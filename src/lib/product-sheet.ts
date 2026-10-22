import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";
import { type CurrentProduct, IMPORT_COLUMNS, type ProductChange, type SheetRow } from "@/lib/product-import";

/**
 * Excel bulk edit, the file half (spec: Excel import and export): products
 * out of and into the database in the sheet's terms, and .xlsx in and out.
 * The decisions about what an upload changes live in product-import.ts.
 */

export async function loadSheetProducts(): Promise<{
  products: CurrentProduct[];
  known: { brands: string[]; departments: string[] };
}> {
  const [rows, brands, departments] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ title: "asc" }, { handle: "asc" }],
      include: {
        brand: { select: { name: true } },
        departments: { select: { name: true }, orderBy: { position: "asc" } },
      },
    }),
    prisma.brand.findMany({ select: { name: true } }),
    prisma.department.findMany({ select: { name: true } }),
  ]);
  return {
    products: rows.map((p) => ({
      handle: p.handle,
      title: p.title,
      brand: p.brand.name,
      departments: p.departments.map((d) => d.name),
      size: p.size,
      unitsPerCarton: p.unitsPerCarton,
      cartonPriceCents: p.cartonPriceCents,
      unitPriceCents: p.unitPriceCents,
      hidden: p.hidden,
      description: p.description,
    })),
    known: { brands: brands.map((b) => b.name), departments: departments.map((d) => d.name) },
  };
}

const WIDTHS: Record<(typeof IMPORT_COLUMNS)[number], number> = {
  Handle: 34,
  Name: 36,
  Brand: 18,
  Departments: 28,
  "Pack size": 11,
  "Units per carton": 9,
  "Carton price": 12,
  "Unit price": 11,
  Hidden: 8,
  Description: 60,
};

export async function buildExportWorkbook(products: CurrentProduct[]): Promise<Buffer> {
  const book = new ExcelJS.Workbook();
  book.creator = "Shree Ganesh admin";
  const sheet = book.addWorksheet("Products", { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }] });
  sheet.columns = IMPORT_COLUMNS.map((header) => ({ header, key: header, width: WIDTHS[header] }));
  sheet.getRow(1).font = { bold: true };

  for (const p of products) {
    sheet.addRow({
      Handle: p.handle,
      Name: p.title,
      Brand: p.brand,
      Departments: p.departments.join("; "),
      "Pack size": p.size ?? "",
      "Units per carton": p.unitsPerCarton ?? "",
      "Carton price": p.cartonPriceCents === null ? "" : p.cartonPriceCents / 100,
      "Unit price": p.unitPriceCents === null ? "" : p.unitPriceCents / 100,
      Hidden: p.hidden ? "Yes" : "No",
      Description: p.description,
    });
  }
  for (const key of ["Carton price", "Unit price"]) sheet.getColumn(key).numFmt = "0.00";
  // The key column is shaded: it identifies the row and must not be edited.
  sheet.getColumn("Handle").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0E8E0" } };
  // Hidden is a Yes/No drop-down, so a typo cannot get in.
  const hidden = sheet.getColumn("Hidden");
  hidden.eachCell((cell, row) => {
    if (row > 1) cell.dataValidation = { type: "list", allowBlank: false, formulae: ['"Yes,No"'] };
  });
  return Buffer.from(await book.xlsx.writeBuffer());
}

/** A cell as text: numbers rounded to cents (Excel stores 3.5 as 3.4999…), formatting dropped. */
function cellText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : value.toFixed(2);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") {
    if ("richText" in value) return value.richText.map((r) => r.text).join("");
    if ("text" in value && typeof value.text === "string") return value.text;
    if ("result" in value) return cellText(value.result as ExcelJS.CellValue);
  }
  return String(value);
}

/** Reads the first sheet: its header row, then one SheetRow per non-empty row. */
export async function readImportWorkbook(data: ArrayBuffer): Promise<{ headers: string[]; rows: SheetRow[] }> {
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(data);
  const sheet = book.worksheets[0];
  if (!sheet) return { headers: [], rows: [] };

  const headerRow = sheet.getRow(1);
  const headers: string[] = [];
  headerRow.eachCell({ includeEmpty: true }, (cell, col) => (headers[col - 1] = cellText(cell.value).trim()));

  const rows: SheetRow[] = [];
  sheet.eachRow({ includeEmpty: false }, (row, number) => {
    if (number === 1) return;
    const cells: SheetRow = {};
    headers.forEach((header, i) => {
      if (header) cells[header] = cellText(row.getCell(i + 1).value);
    });
    if (Object.values(cells).some((v) => v.trim() !== "")) rows.push(cells);
  });
  return { headers, rows };
}

/** Applies planned changes in one transaction, translating names back to ids. */
export async function applyImport(changes: ProductChange[]): Promise<void> {
  const [brands, departments] = await Promise.all([
    prisma.brand.findMany({ select: { id: true, name: true } }),
    prisma.department.findMany({ select: { id: true, name: true } }),
  ]);
  const brandId = new Map(brands.map((b) => [b.name, b.id]));
  const departmentId = new Map(departments.map((d) => [d.name, d.id]));

  await prisma.$transaction(
    changes.map(({ handle, update }) =>
      prisma.product.update({
        where: { handle },
        data: {
          ...(update.title !== undefined ? { title: update.title } : {}),
          ...(update.brand !== undefined ? { brandId: brandId.get(update.brand)! } : {}),
          ...(update.departments !== undefined
            ? { departments: { set: update.departments.map((name) => ({ id: departmentId.get(name)! })) } }
            : {}),
          ...(update.size !== undefined ? { size: update.size } : {}),
          ...(update.unitsPerCarton !== undefined ? { unitsPerCarton: update.unitsPerCarton } : {}),
          ...(update.cartonPriceCents !== undefined ? { cartonPriceCents: update.cartonPriceCents } : {}),
          ...(update.unitPriceCents !== undefined ? { unitPriceCents: update.unitPriceCents } : {}),
          ...(update.hidden !== undefined ? { hidden: update.hidden } : {}),
          ...(update.description !== undefined ? { description: update.description } : {}),
        },
      }),
    ),
  );
}

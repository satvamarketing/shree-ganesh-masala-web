import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  FileSpreadsheet,
  Image as ImageIcon,
  Plus,
  Store,
  Type,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/admin/ui";
import { quantityText, STATUS_STYLES, statusLabel, timeAgo } from "@/lib/enquiry-kinds";
import { estimateSaved } from "@/lib/enquiry-store";
import { prisma } from "@/lib/db";
import { formatCents } from "@/lib/prices";
import { getBusiness } from "@/lib/site-data";
import { requireStaff } from "@/lib/staff";

export const metadata: Metadata = { title: "Dashboard" };

const BRISBANE = "Australia/Brisbane";

/**
 * The admin home: what needs answering, how far the catalogue has to go, and
 * what the website says right now, each with the way to change it.
 */
export default async function DashboardPage() {
  const session = await requireStaff();
  const [
    newCount,
    quotedCount,
    recent,
    products,
    withPhoto,
    priced,
    hidden,
    rows,
    banners,
    topBar,
    subscribers,
    business,
  ] = await Promise.all([
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.enquiry.count({ where: { status: "QUOTED" } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { lines: { orderBy: { position: "asc" } } },
    }),
    prisma.product.count(),
    prisma.product.count({ where: { imageUrl: { not: null } } }),
    prisma.product.count({ where: { OR: [{ unitPriceCents: { not: null } }, { cartonPriceCents: { not: null } }] } }),
    prisma.product.count({ where: { hidden: true } }),
    prisma.specialityRow.findMany({ select: { title: true, _count: { select: { items: true } } }, orderBy: { position: "asc" } }),
    prisma.banner.count(),
    prisma.topBarMessage.count(),
    prisma.subscriber.count(),
    getBusiness(),
  ]);

  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-AU", { timeZone: BRISBANE, hour: "numeric", hourCycle: "h23" }).format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat("en-AU", { timeZone: BRISBANE, weekday: "long", day: "numeric", month: "long" }).format(now);
  const comingSoon = rows.filter((r) => r._count.items === 0);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h1 className="font-serif text-[clamp(28px,3vw,36px)] leading-tight text-ink">
          {greeting}, {session.user.name.split(" ")[0]}
        </h1>
        <p className="text-[15px] text-muted">{today}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* ------------------------------------------------------- Enquiries */}
        <Card flush className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
            <div>
              <h2 className="text-[17px] font-bold text-ink">Enquiries</h2>
              <p className="text-[14px] text-muted">
                {newCount === 0 && quotedCount === 0
                  ? "Nothing waiting for a reply."
                  : [
                      newCount > 0 ? `${newCount} new to answer` : null,
                      quotedCount > 0 ? `${quotedCount} quoted, waiting on the buyer` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
              </p>
            </div>
            <Link
              href={newCount > 0 ? "/admin/enquiries?status=new" : "/admin/enquiries"}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold ${
                newCount > 0 ? "bg-red text-white hover:bg-red-dark" : "border-[1.5px] border-line-deep text-ink hover:border-ink"
              }`}
            >
              {newCount > 0 ? `Answer ${newCount === 1 ? "it" : "them"}` : "Open inbox"} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 pt-4 pb-6 text-[15px] text-body sm:px-6">
              Messages from the contact form and order lists from the website will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {recent.map((e) => {
                let summary = e.subject;
                if (e.type === "ORDER_LIST") {
                  const estimate = estimateSaved(e.lines);
                  const first = e.lines[0];
                  summary =
                    `Order list: ${first ? `${quantityText(first)} ${first.title}` : ""}` +
                    (e.lines.length > 1 ? ` and ${e.lines.length - 1} more` : "") +
                    (estimate.totalCents !== null ? ` · est. ${formatCents(estimate.totalCents)}` : "");
                }
                return (
                  <li key={e.id}>
                    <Link href={`/admin/enquiries/${e.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-sand/60 sm:px-6">
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-bold ${STATUS_STYLES[e.status]}`}>
                        {statusLabel(e.status)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold text-ink">
                          {e.name}
                          {e.business ? <span className="font-normal text-muted"> · {e.business}</span> : null}
                        </span>
                        <span className="block truncate text-[14px] text-body">{summary}</span>
                      </span>
                      <span className="hidden shrink-0 text-[13px] text-muted sm:block">{timeAgo(e.createdAt, now)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* --------------------------------------------------- Quick actions */}
        <Card>
          <h2 className="mb-3 text-[17px] font-bold text-ink">Quick actions</h2>
          <ul className="grid gap-1">
            <QuickAction href="/admin/products/new" Icon={Plus} label="Add a product" />
            <QuickAction href="/admin/products/import" Icon={FileSpreadsheet} label="Update prices with Excel" />
            <QuickAction href="/admin/banners" Icon={ImageIcon} label="Change the home banners" />
            <QuickAction href="/admin/site-text" Icon={Type} label="Edit the website's text" />
            <QuickAction href="/admin/business" Icon={Store} label="Phone, address and hours" />
            <QuickAction href="/" Icon={ExternalLink} label="View the website" external />
          </ul>
        </Card>

        {/* ------------------------------------------------------- Catalogue */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[17px] font-bold text-ink">Catalogue</h2>
            <p className="text-[14px] text-muted">
              {products.toLocaleString("en-AU")} products
              {hidden > 0 ? (
                <>
                  {" · "}
                  <Link href="/admin/products?filter=hidden" className="font-bold text-red hover:text-red-dark">
                    {hidden} hidden
                  </Link>
                </>
              ) : null}
            </p>
          </div>
          <div className="grid gap-5">
            <Progress
              label="Photos"
              done={withPhoto}
              total={products}
              doneText="have a photo"
              todo={products - withPhoto}
              todoHref="/admin/products?filter=no-photo"
              todoText={(n) => `Add the ${n.toLocaleString("en-AU")} missing`}
            />
            <Progress
              label="Prices"
              done={priced}
              total={products}
              doneText="show a price"
              todo={products - priced}
              todoHref={priced === 0 ? "/admin/products/import" : "/admin/products?filter=no-price"}
              todoText={(n) => (priced === 0 ? "Fill them in with Excel" : `Price the ${n.toLocaleString("en-AU")} left`)}
              note="Products without a price say “Enquire for price”."
            />
          </div>
          {comingSoon.length > 0 ? (
            <p className="mt-5 rounded-xl bg-sand px-4 py-3 text-[14.5px] text-body">
              {comingSoon.length === 1 ? "One home page row says" : `${comingSoon.length} home page rows say`} “Coming soon”
              ({comingSoon.map((r) => r.title).join(", ")}).{" "}
              <Link href="/admin/specialities" className="font-bold text-red hover:text-red-dark">
                Add products to {comingSoon.length === 1 ? "it" : "them"}
              </Link>
            </p>
          ) : null}
        </Card>

        {/* ---------------------------------------------- On the website now */}
        <Card>
          <h2 className="mb-3 text-[17px] font-bold text-ink">On the website now</h2>
          <dl className="grid gap-2.5 text-[14.5px]">
            <Fact label="Phone" value={business.phone} href="/admin/business" />
            <Fact
              label="Hours"
              value={
                <>
                  {business.hours.short}
                  {business.hours.note ? <span className="block text-muted">{business.hours.note}</span> : null}
                </>
              }
              href="/admin/business"
            />
            <Fact label="Banners" value={banners === 0 ? "None" : `${banners} on the home page`} href="/admin/banners" />
            <Fact label="Top bar" value={topBar === 0 ? "Not shown" : `${topBar} rotating ${topBar === 1 ? "message" : "messages"}`} href="/admin/top-bar" />
            <Fact
              label="Newsletter"
              value={`${subscribers.toLocaleString("en-AU")} ${subscribers === 1 ? "subscriber" : "subscribers"}`}
              href="/admin/newsletter"
            />
          </dl>
        </Card>
      </div>
    </>
  );
}

function QuickAction({ href, Icon, label, external = false }: { href: string; Icon: LucideIcon; label: string; external?: boolean }) {
  return (
    <li>
      <Link
        href={href}
        {...(external ? { target: "_blank" } : {})}
        className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-[15px] font-bold text-ink hover:bg-sand"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sand text-red">
          <Icon size={17} aria-hidden="true" />
        </span>
        {label}
      </Link>
    </li>
  );
}

/** One catalogue measure: a bar, the count, and a link to what is left. */
function Progress({
  label,
  done,
  total,
  doneText,
  todo,
  todoHref,
  todoText,
  note,
}: {
  label: string;
  done: number;
  total: number;
  doneText: string;
  todo: number;
  todoHref: string;
  todoText: (n: number) => string;
  note?: string;
}) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-[15px] text-ink">
          <span className="font-bold">{label}:</span> {done.toLocaleString("en-AU")} of {total.toLocaleString("en-AU")} {doneText}
        </span>
        {todo > 0 ? (
          <Link href={todoHref} className="inline-flex items-center gap-1 text-[14px] font-bold text-red hover:text-red-dark">
            {todoText(todo)} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        ) : (
          <span className="text-[14px] font-bold text-[#2e7d32]">All done</span>
        )}
      </div>
      <div
        role="progressbar"
        aria-label={`${label}: ${percent}%`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full rounded-full bg-red" style={{ width: `${percent}%` }} />
      </div>
      {note ? <p className="mt-1.5 text-[13px] text-muted">{note}</p> : null}
    </div>
  );
}

function Fact({ label, value, href }: { label: string; value: React.ReactNode; href: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 font-bold text-muted">{label}</dt>
      <dd className="min-w-0 text-right">
        <Link href={href} className="text-ink hover:text-red">
          {value}
        </Link>
      </dd>
    </div>
  );
}

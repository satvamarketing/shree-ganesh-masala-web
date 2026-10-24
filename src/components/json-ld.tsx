import { site } from "@/data/site";
import { DAYS } from "@/lib/business";
import type { ShopProduct } from "@/lib/catalog-data";
import { getBusiness, getSiteText } from "@/lib/site-data";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export async function OrganizationJsonLd() {
  const [business, t] = await Promise.all([getBusiness(), getSiteText()]);
  const address = {
    "@type": "PostalAddress",
    streetAddress: business.street,
    addressLocality: business.suburb,
    addressRegion: business.state,
    postalCode: business.postcode,
    addressCountry: "AU",
  };

  const sameAs = [business.facebook, business.instagram].filter(
    (u) => u !== "",
  );

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: site.legalName,
            alternateName: site.name,
            url: SITE_URL,
            logo: absoluteUrl("/logo/shree-ganesh.webp"),
            email: business.email,
            telephone: business.phone,
            foundingDate: String(site.foundedYear),
            description: t.G1,
            address,
            // Omitted entirely while no real profiles are known — the live
            // site's only social link is an unreplaced Shopify default.
            ...(sameAs.length > 0 ? { sameAs } : {}),
          },
          {
            "@type": "LocalBusiness",
            "@id": `${SITE_URL}/#warehouse`,
            name: site.legalName,
            url: SITE_URL,
            image: absoluteUrl("/logo/shree-ganesh.webp"),
            email: business.email,
            telephone: business.phone,
            address,
            parentOrganization: { "@id": `${SITE_URL}/#organization` },
            openingHoursSpecification: [
              {
                "@type": "OpeningHoursSpecification",
                // The same days and times as the hours shown on the page.
                dayOfWeek: DAYS.filter((d) => business.hours.days.includes(d.key)).map((d) => d.schema),
                opens: business.opensAt,
                closes: business.closesAt,
              },
            ],
          },
        ],
      }}
    />
  );
}

export function ProductJsonLd({ product }: { product: ShopProduct }) {
  const url = absoluteUrl(`/range/${product.handle}`);
  // One offer per price the page shows, and none for "Enquire for price":
  // an invented offer would be a false claim to search engines.
  const offers = [
    product.cartonPriceCents !== null
      ? { price: product.cartonPriceCents, description: "per carton" }
      : null,
    product.unitPriceCents !== null ? { price: product.unitPriceCents, description: "each" } : null,
  ]
    .filter((o) => o !== null)
    .map((o) => ({
      "@type": "Offer",
      price: (o.price / 100).toFixed(2),
      priceCurrency: "AUD",
      description: o.description,
      url,
    }));

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        ...(product.image ? { image: absoluteUrl(product.image) } : {}),
        brand: { "@type": "Brand", name: product.brand },
        ...(product.description ? { description: product.description } : {}),
        ...(product.size ? { size: product.size } : {}),
        url,
        ...(offers.length > 0 ? { offers } : {}),
      }}
    />
  );
}

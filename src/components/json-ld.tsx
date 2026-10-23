import { site } from "@/data/site";
import type { ShopProduct } from "@/lib/catalog-data";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function OrganizationJsonLd() {
  const address = {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.suburb,
    addressRegion: site.address.state,
    postalCode: site.address.postcode,
    addressCountry: site.address.country,
  };

  const sameAs = [site.social.facebook, site.social.instagram].filter(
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
            email: site.email,
            telephone: site.phone,
            foundingDate: String(site.foundedYear),
            description: site.description,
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
            email: site.email,
            telephone: site.phone,
            address,
            parentOrganization: { "@id": `${SITE_URL}/#organization` },
            openingHoursSpecification: [
              {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                ],
                opens: "10:00",
                closes: "15:30",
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

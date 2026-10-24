import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Tag, Truck } from "lucide-react";
import { BrandTile } from "@/components/brand-tile";
import { DepartmentCard } from "@/components/department-card";
import { ProductCard } from "@/components/product-card";
import { ProductRail } from "@/components/product-rail";
import { Reveal } from "@/components/reveal";
import { BannerSlider } from "@/components/sections/banner-slider";
import { CertBadges } from "@/components/sections/cert-badges";
import { ContactBlock } from "@/components/sections/contact-block";
import { WhatWeDo } from "@/components/sections/what-we-do";
import { VideoRow } from "@/components/video-gallery";
import { Button, Display } from "@/components/ui";
import { images } from "@/data/images";
import { toPlayable, videos } from "@/data/videos";
import { productEnquiryHref, site } from "@/data/site";
import { getDepartments, getHouseBrands, getSpecialities } from "@/lib/catalog-data";
import { hasPrice } from "@/lib/prices";
import { getBanners, getBusiness, getSiteText } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Herbs & Spices Since 1969",
    description: (await getSiteText()).G1,
    alternates: { canonical: "/" },
  };
}

const BENEFIT_ICONS = [Truck, BadgeCheck, Tag] as const;


/**
 * The home page, restructured in client round 2 after Sagoon Group: banner
 * slider, who we are, what we do, then the products, which are the main focus.
 * v7's five-chapter narrative, the trade-account band and everything built
 * around trade accounts are gone.
 */
export default async function HomePage() {
  const photo = images.spiceSpoons;
  const [departments, brands, specialities, business, banners, t] = await Promise.all([
    getDepartments(),
    getHouseBrands(),
    getSpecialities(),
    getBusiness(),
    getBanners(),
    getSiteText(),
  ]);
  const benefits = [
    { title: t.H2, body: t.H3 },
    { title: t.H4, body: t.H5 },
    { title: t.H6, body: t.H7 },
  ];
  /** The eight biggest aisles, for the "shop by department" grid. */
  const topDepartments = [...departments].sort((a, b) => b.count - a.count).slice(0, 8);

  return (
    <>
      <h1 className="sr-only-label">
        {site.name}: herbs and spices, flours, snacks, sweets and pickles since{" "}
        {site.foundedYear}
      </h1>

      <BannerSlider slides={banners} />

      {/* ------------------------------ Benefits ----------------------------- */}
      <section className="border-b border-line bg-white">
        <ul className="shell grid gap-x-8 gap-y-5 py-[clamp(24px,3vw,34px)] sm:grid-cols-3">
          {benefits.map((b, i) => {
            const Icon = BENEFIT_ICONS[i];
            return (
              <li key={i} className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sand text-red">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[15.5px] font-bold text-ink">
                    {b.title}
                  </span>
                  <span className="block text-[14px] text-muted">{b.body}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ----------------------------- Who we are ---------------------------- */}
      <section className="bg-white">
        <div className="shell grid items-center gap-[clamp(30px,4vw,64px)] py-[clamp(48px,5vw,80px)] md:grid-cols-[1fr_1.15fr]">
          <Reveal className="relative aspect-[4/5] max-h-[520px] w-full overflow-hidden rounded-[24px] bg-sand-deep">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 768px) 100vw, 520px"
              className="object-cover"
            />
          </Reveal>
          <div>
            <Reveal>
              <Display className="mb-[clamp(20px,2.4vw,28px)] max-w-[18ch] text-ink">
                {t.H8}
              </Display>
            </Reveal>
            {[t.H9, t.H10].map((para, i) => (
              <Reveal key={i} delay={140 + i * 70}>
                <p className="mb-5 max-w-[58ch] text-[clamp(15.5px,1vw,17px)] leading-[1.75] text-body">
                  {para}
                </p>
              </Reveal>
            ))}
            <Reveal delay={280} className="mt-3">
              <Button href="/about" variant="outlineDark">
                {t.H11}
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      <WhatWeDo />

      {/* ------------------------------ Products ----------------------------- */}
      <section className="bg-white">
        <div className="shell py-[clamp(48px,5vw,80px)]">
          <Reveal className="mb-[clamp(36px,4vw,56px)]">
            <Display className="text-ink">{t.H19}</Display>
            {business.gstNote && specialities.some((row) => row.items.some(hasPrice)) ? (
              <p className="mt-3 text-[14px] text-muted">{business.gstNote}</p>
            ) : null}
          </Reveal>

          <div className="grid gap-[clamp(44px,5vw,68px)]">
            {specialities.map((row) => (
              // min-w-0: a grid item will not shrink below its content by
              // default, so without it the swipe row's full width would
              // stretch this column, and with it the whole page, sideways.
              <Reveal key={row.id} className="min-w-0">
                <div className="mb-[clamp(18px,2vw,24px)] flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
                  <div>
                    <h3 className="font-serif text-[clamp(24px,2.4vw,32px)] leading-[1.15] font-normal text-ink">
                      {row.title}
                    </h3>
                    <p className="mt-1.5 text-[15px] text-muted">{row.blurb}</p>
                  </div>
                  {row.department ? (
                    <Link
                      href={`/range?department=${row.department}`}
                      aria-label={`View all ${row.title}`}
                      className="text-[14.5px] font-bold whitespace-nowrap text-red hover:text-red-dark"
                    >
                      View all →
                    </Link>
                  ) : null}
                </div>
                {row.items.length > 0 ? (
                  <ProductRail label={`${row.title} products`}>
                    {row.items.map((product) => (
                      <ProductCard key={product.handle} product={product} />
                    ))}
                  </ProductRail>
                ) : (
                  <ComingSoon title={row.title} />
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- Videos ------------------------------ */}
      {/* Client round 3: the client's product ads, after the products they
          sell. Dark, so the posters' red and yellow stand out between the
          white and sand sections either side. */}
      <section className="bg-ink text-white">
        <div className="shell py-[clamp(48px,5vw,80px)]">
          <Reveal>
            <Display className="mb-[clamp(28px,3.2vw,40px)] text-white">Watch Our Videos</Display>
          </Reveal>
          <Reveal className="min-w-0">
            <VideoRow videos={videos.map(toPlayable)} />
          </Reveal>
        </div>
      </section>

      {/* ----------------------------- Departments --------------------------- */}
      <section className="bg-sand">
        <div className="shell py-[clamp(48px,5vw,76px)]">
          <div className="mb-[clamp(28px,3.2vw,40px)] flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <Display className="text-ink">{t.H30}</Display>
            </Reveal>
            <Reveal delay={70}>
              <Button href="/departments" variant="outlineDark">
                All {departments.length} departments
              </Button>
            </Reveal>
          </div>
          <Reveal
            delay={140}
            className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))]"
          >
            {topDepartments.map((department) => (
              <DepartmentCard key={department.slug} department={department} />
            ))}
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- Brands ------------------------------ */}
      <section className="bg-white">
        <div className="shell py-[clamp(48px,5vw,76px)]">
          <Reveal>
            <Display className="mb-[clamp(28px,3.2vw,40px)] text-ink">
              {t.H31}
            </Display>
          </Reveal>
          <Reveal
            delay={140}
            className="grid gap-[clamp(14px,2vw,22px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))]"
          >
            {brands.map((b) => (
              <Link
                key={b.slug}
                href={`/range?brand=${encodeURIComponent(b.name)}`}
                aria-label={`Browse ${b.name}`}
                className="block rounded-2xl transition-transform hover:-translate-y-1"
              >
                <BrandTile brand={b} />
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---------------------------- Why choose us -------------------------- */}
      <section className="bg-sand">
        <div className="shell py-[clamp(48px,5vw,76px)]">
          <Reveal>
            <Display className="mb-[clamp(24px,3vw,36px)] text-ink">
              {t.H32}
            </Display>
          </Reveal>
          <Reveal
            delay={140}
            className="grid gap-[clamp(20px,2.5vw,30px)] [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]"
          >
            {[t.H33, t.H34].map((para, i) => (
              <p
                key={i}
                className="text-[16.5px] leading-[1.8] text-ink-deep"
              >
                {para}
              </p>
            ))}
          </Reveal>
        </div>
      </section>

      <CertBadges />
      <ContactBlock />
    </>
  );
}

/**
 * Stands in for a speciality row with no products yet (today the ghee and
 * cold pressed oils, and the Amdavadi frozen snacks). It disappears once
 * staff add products to the row in the admin.
 */
function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-[20px] border border-dashed border-line-deep bg-sand px-[clamp(22px,3vw,36px)] py-[clamp(22px,2.6vw,30px)]">
      <div>
        <div className="mb-1.5 text-[11.5px] font-extrabold tracking-[2px] text-red uppercase">
          Coming soon
        </div>
        <p className="text-[16px] text-ink">Ask us about {title}.</p>
      </div>
      <Button href={productEnquiryHref(title)} variant="red">
        Enquire now
      </Button>
    </div>
  );
}

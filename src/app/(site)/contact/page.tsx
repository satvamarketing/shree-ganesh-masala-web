import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ContactForm,
  PrefilledContactForm,
} from "@/components/forms/contact-form";
import { StaticMap } from "@/components/static-map";
import { Eyebrow } from "@/components/ui";
import { getBusiness, getSiteText } from "@/lib/site-data";

export async function generateMetadata(): Promise<Metadata> {
  const business = await getBusiness();
  return {
    title: "Contact",
    description: `Talk to Shree Ganesh. ${business.address}. Phone ${business.phone}, ${business.hours.short}.`,
    alternates: { canonical: "/contact" },
  };
}

function InfoCard({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[18px] border border-line bg-white px-6.5 py-6">
      <div className="mb-2 text-[12px] font-extrabold tracking-[2px] text-red uppercase">
        {label}
      </div>
      <div className="text-[17px] leading-[1.5] font-semibold text-ink">
        {children}
      </div>
    </div>
  );
}

export default async function ContactPage() {
  const [business, t] = await Promise.all([getBusiness(), getSiteText()]);
  const formText = { heading: t.C3, sentHeading: t.C4, sentText: t.C5 };
  return (
    <>
      <section className="border-b border-line bg-sand">
        <div className="shell py-[clamp(40px,4.5vw,64px)]">
          <Eyebrow className="mb-3.5">Contact</Eyebrow>
          <h1 className="mb-4.5 font-serif text-[clamp(38px,4.6vw,62px)] leading-[1.06] font-normal text-ink">
            {t.C1}
          </h1>
          <p className="max-w-[520px] text-[clamp(15.5px,1vw,17px)] leading-[1.65] text-body">
            {t.C2}
          </p>
        </div>
      </section>

      <section className="shell py-[clamp(40px,4.5vw,64px)]">
        <div className="grid items-start gap-[clamp(28px,3.4vw,46px)] lg:grid-cols-2">
          <div className="grid gap-3.5">
            <InfoCard label="Address">
              {business.street},
              <br />
              {business.suburb} {business.state} {business.postcode}
            </InfoCard>

            <InfoCard label="Phone">
              <a href={business.phoneHref} className="text-ink hover:text-red">
                {business.phone}
              </a>
            </InfoCard>

            <InfoCard label="Email">
              <a href={`mailto:${business.email}`} className="text-ink hover:text-red">
                {business.email}
              </a>
            </InfoCard>

            <InfoCard label="Hours">
              {business.hours.short}
              {business.hours.note ? (
                <>
                  <br />
                  <span className="text-[15px] font-medium text-muted">
                    {business.hours.note}
                  </span>
                </>
              ) : null}
            </InfoCard>

            <StaticMap address={business.address} />
          </div>

          <div className="rounded-[26px] border border-line bg-white p-[clamp(28px,3.5vw,44px)]">
            <Suspense fallback={<ContactForm text={formText} />}>
              <PrefilledContactForm text={formText} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}

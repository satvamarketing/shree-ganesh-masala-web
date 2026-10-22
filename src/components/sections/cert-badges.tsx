import Image from "next/image";
import { Reveal } from "@/components/reveal";
import { Display } from "@/components/ui";
import { images } from "@/data/images";

/**
 * The trust strip. Client round 3 removed the two licensed certification marks
 * (Australian Owned, HACCP International), leaving the "100% Australian Owned &
 * Operated" badge, which needs no licence. The heading names what it shows,
 * since "Certifications" over a single badge read thin.
 */
const BADGES = [
  { slot: images.badgeAustralianOwnedOperated, caption: "Owned & operated" },
] as const;

export function CertBadges() {
  const visible = BADGES.filter((b) => b.slot.src !== "");

  return (
    <section className="border-y border-line bg-white">
      <div className="shell grid items-center gap-[clamp(24px,4vw,48px)] py-[clamp(44px,5.5vw,68px)] lg:grid-cols-2">
        <Reveal>
          <Display size="section" className="text-ink">
            Australian Owned &amp; Operated
          </Display>
        </Reveal>

        <Reveal delay={70}>
          <ul className="flex flex-wrap items-start justify-start gap-[clamp(14px,2.5vw,28px)]">
            {visible.map(({ slot, caption }) => (
              <li key={caption} className="w-32 text-center">
                <div className="relative h-32 w-32 overflow-hidden rounded-[18px] bg-sand">
                  <Image
                    src={slot.src}
                    alt={slot.alt}
                    fill
                    sizes="128px"
                    className="object-contain p-2.5"
                  />
                </div>
                <div className="mt-2.5 text-[11px] leading-[1.4] font-bold tracking-[0.6px] text-faint uppercase">
                  {caption}
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * A swipeable row of product cards, for the home page's speciality rows.
 *
 * Client round 3 asked for more product pictures. A grid of twelve per row
 * would stack 60-odd cards on a phone, so each row scrolls sideways instead:
 * four cards across on a laptop with arrows, and on a phone one card and a bit
 * of the next, which is the cue to swipe. It is native scroll-snap, so touch,
 * trackpad and shift-wheel all work with no gesture code; the arrows only
 * scroll it, and disable themselves at either end.
 */
/** Product cards: four across on a laptop, one and a bit on a phone. */
const CARD_WIDTHS =
  "w-[78%] sm:w-[calc((100%-20px)/2)] md:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)]";

export function ProductRail({
  label,
  children,
  itemWidths = CARD_WIDTHS,
  arrowTop = "top-[100px]",
}: {
  /** What the row holds, for screen readers and the arrow labels. */
  label: string;
  children: ReactNode;
  /** Tailwind widths for each item, when the items are not product cards. */
  itemWidths?: string;
  /** Where the arrows sit: level with the middle of the items' pictures. */
  arrowTop?: string;
}) {
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    // A few pixels of slack: snapping lands on the cards, not on exact zero.
    setAtStart(list.scrollLeft <= 8);
    setAtEnd(list.scrollLeft + list.clientWidth >= list.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    update();
    list.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      list.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const page = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({
      left: direction * list.clientWidth * 0.9,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const arrow =
    `absolute ${arrowTop} z-10 hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink shadow-card transition-[color,background-color,opacity] hover:bg-red hover:text-white disabled:pointer-events-none disabled:opacity-0 md:flex`;

  return (
    <div className="relative">
      <ul
        id={id}
        ref={listRef}
        aria-label={label}
        className="-mx-1 flex snap-x snap-mandatory scroll-px-1 gap-5 overflow-x-auto overscroll-x-contain px-1 pt-2 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <li className={`flex shrink-0 snap-start flex-col ${itemWidths} [&>*]:flex-1`}>
            {child}
          </li>
        ))}
      </ul>

      <button
        type="button"
        aria-label={`Previous ${label}`}
        aria-controls={id}
        disabled={atStart}
        onClick={() => page(-1)}
        className={`${arrow} -left-4`}
      >
        <ChevronLeft size={22} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`More ${label}`}
        aria-controls={id}
        disabled={atEnd}
        onClick={() => page(1)}
        className={`${arrow} -right-4`}
      >
        <ChevronRight size={22} aria-hidden="true" />
      </button>
    </div>
  );
}

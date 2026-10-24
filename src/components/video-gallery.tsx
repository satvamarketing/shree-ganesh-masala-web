"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProductRail } from "@/components/product-rail";
import type { PlayableVideo } from "@/data/videos";

/**
 * The client's product videos: portrait cards that open a player with sound
 * (client round 3). Nothing downloads until a card is tapped: the cards show
 * only their posters, and the player loads the one video it is showing. The
 * videos are 1080x1920 and the ads' Hindi voice-over is the point, so they
 * play with sound in a large player rather than as muted previews.
 */

const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function VideoCard({ video, onPlay, size = "row" }: { video: PlayableVideo; onPlay: () => void; size?: "row" | "single" }) {
  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={onPlay}
        aria-label={`Play the ${video.brand} ${video.title} video (${duration(video.seconds)})`}
        className="group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[18px] bg-ink-deep"
      >
        <Image
          src={video.poster}
          alt=""
          fill
          sizes={size === "single" ? "180px" : "(max-width: 640px) 40vw, (max-width: 1024px) 30vw, 220px"}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-ink/10 transition-colors group-hover:bg-ink/25">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-red shadow-card transition-colors group-hover:bg-red group-hover:text-white">
            <Play size={22} fill="currentColor" aria-hidden="true" className="ml-0.5" />
          </span>
        </span>
        <span className="absolute right-2.5 bottom-2.5 rounded-full bg-ink/75 px-2 py-0.5 text-[12px] font-bold text-white">
          {duration(video.seconds)}
        </span>
      </button>
      {size === "row" ? (
        <div className="mt-3 px-0.5">
          <div className="text-[11px] font-bold tracking-[1px] text-white/60 uppercase">{video.brand}</div>
          <Link href={video.href} className="text-[15.5px] leading-snug font-bold text-white hover:text-gold">
            {video.title}
          </Link>
        </div>
      ) : null}
    </div>
  );
}

/** The home page's row of videos. */
export function VideoRow({ videos }: { videos: PlayableVideo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ProductRail
        label="videos"
        // On a phone, two cards and the edge of a third: the cue to swipe.
        itemWidths="w-[40%] sm:w-[calc((100%-40px)/3)] md:w-[calc((100%-60px)/4)] lg:w-[calc((100%-80px)/5)]"
        arrowTop="top-[42%]"
      >
        {videos.map((video, i) => (
          <VideoCard key={video.slug} video={video} onPlay={() => setOpen(i)} />
        ))}
      </ProductRail>
      {open !== null ? <VideoPlayer videos={videos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

/** One product's video, as a small card on its product page. */
export function ProductVideo({ video }: { video: PlayableVideo }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-7 flex items-center gap-5 border-t border-line pt-7">
      <div className="w-[120px] shrink-0">
        <VideoCard video={video} size="single" onPlay={() => setOpen(true)} />
      </div>
      <div>
        <div className="mb-1 text-[12px] font-extrabold tracking-[2px] text-red uppercase">Watch the video</div>
        <p className="mb-3 text-[15px] leading-[1.6] text-body">
          See how it is used, in our {duration(video.seconds)} video.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line-deep bg-white px-5 py-2.5 text-[14px] font-bold text-ink hover:border-ink"
        >
          <Play size={15} fill="currentColor" aria-hidden="true" /> Play video
        </button>
      </div>
      {open ? <VideoPlayer videos={[video]} index={0} onIndex={() => {}} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}

/**
 * The full-screen player. Escape or the close button shuts it; the arrows
 * (or ← →, or a sideways swipe above the controls) move between videos; focus
 * goes back to where it was. If the browser will not start playback with
 * sound by itself, the video waits on its play button.
 */
function VideoPlayer({
  videos,
  index,
  onIndex,
  onClose,
}: {
  videos: PlayableVideo[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const video = videos[index];
  const many = videos.length > 1;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (step: number) => {
      if (many) onIndex((index + step + videos.length) % videos.length);
    },
    [many, index, videos.length, onIndex],
  );

  // Keyboard, scroll lock and focus return, while the player is open.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && dialogRef.current) {
        // Keep Tab inside the player while it covers the page.
        const items = [...dialogRef.current.querySelectorAll<HTMLElement>("button, a[href], video")].filter(
          (el) => el.offsetParent !== null,
        );
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [go, onClose]);

  // Start each video; a browser that blocks sound waits for a tap on play.
  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, [video.src]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${video.brand} ${video.title} video`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-deep/95 p-3 sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close video"
        className="absolute top-3 right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white hover:text-ink sm:top-5 sm:right-5"
      >
        <X size={22} aria-hidden="true" />
      </button>

      {many ? (
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous video"
          className="absolute left-5 hidden h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white hover:text-ink md:flex"
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </button>
      ) : null}

      <div className="flex max-h-full w-full flex-col items-center gap-3">
        <div
          className="relative aspect-[9/16] h-[min(80dvh,calc((100vw-24px)*16/9))] max-w-full overflow-hidden rounded-[16px] bg-black"
          onTouchStart={(e) => {
            const t = e.touches[0];
            const box = e.currentTarget.getBoundingClientRect();
            // Leave the bottom strip to the video's own controls (scrubbing).
            touchStart.current = t.clientY < box.bottom - 80 ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - start.x;
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(t.clientY - start.y) * 1.5) go(dx < 0 ? 1 : -1);
          }}
        >
          <video
            key={video.src}
            ref={videoRef}
            src={video.src}
            poster={video.poster}
            controls
            playsInline
            preload="auto"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex w-full max-w-[460px] items-center justify-between gap-3 text-white">
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[1px] text-white/60 uppercase">{video.brand}</div>
            <div className="line-clamp-2 text-[16px] leading-snug font-bold">{video.title}</div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {many ? (
              <span className="flex md:hidden">
                <button type="button" onClick={() => go(-1)} aria-label="Previous video" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10">
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Next video" className="ml-1.5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10">
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </span>
            ) : null}
            <Link
              href={video.href}
              onClick={onClose}
              className="rounded-full bg-gold px-4 py-2.5 text-[13.5px] font-extrabold text-ink hover:bg-gold-soft"
            >
              {video.linkLabel}
            </Link>
          </div>
        </div>
        {many ? <div className="text-[12.5px] text-white/50">{index + 1} of {videos.length}</div> : null}
      </div>

      {many ? (
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next video"
          className="absolute right-5 hidden h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white hover:text-ink md:flex"
        >
          <ChevronRight size={24} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

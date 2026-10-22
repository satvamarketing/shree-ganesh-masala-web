import Image from "next/image";
import { images } from "@/data/images";

/** The centred card around the sign-in, forgot-password and reset pages. */
export function AuthFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex justify-center">
          <Image src={images.logo.src} alt="Shree Ganesh" width={160} height={64} className="h-14 w-auto" priority />
        </div>
        <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
          <h1 className="mb-5 font-serif text-[28px] leading-tight font-normal text-ink">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}

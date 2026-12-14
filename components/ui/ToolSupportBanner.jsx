"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";
import SupportModal from "@/components/ui/SupportModal";
import Link from "next/link";

const SupportModalContext = createContext(null);

export function useSupportModal() {
  const context = useContext(SupportModalContext);
  if (!context) {
    throw new Error(
      "useSupportModal must be used inside SupportModalProvider.",
    );
  }
  return context;
}

export function SupportModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const openSupportModal = useCallback(() => setIsOpen(true), []);

  return (
    <SupportModalContext.Provider value={openSupportModal}>
      {children}
      <SupportModal isOpen={isOpen} onClose={setIsOpen} />
    </SupportModalContext.Provider>
  );
}

export default function ToolSupportBanner({ toolCount }) {
  const pathname = usePathname() || "";
  const openSupportModal = useSupportModal();

  if (!pathname.startsWith("/tools/")) return null;

  return (
    <div className="mx-auto mb-6 w-[95%]">
      <section
        aria-labelledby="tool-support-title"
        className="relative isolate overflow-hidden rounded-[1.35rem] border border-brandColor/10 bg-white shadow-[0_8px_24px_-18px_rgba(30,41,59,0.35)] dark:border-slate-800 dark:bg-slate-950"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_92%_50%,rgba(250,204,21,0.15),transparent_42%),linear-gradient(115deg,rgba(255,255,255,0.98),rgba(250,250,255,0.96))] dark:bg-[radial-gradient(ellipse_at_92%_50%,rgba(250,204,21,0.08),transparent_42%),linear-gradient(115deg,rgba(2,6,23,0.98),rgba(15,23,42,0.96))]"
        />
        <div className="relative flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-6 lg:px-7">
          <div className="flex flex-col sm:flex-row min-w-0 flex-1 items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <div className="flex size-20 items-center justify-center rounded-full border-2 border-white bg-emerald-50 p-1 ring-1 ring-violet-200 dark:border-slate-900 dark:bg-emerald-950/50 dark:ring-slate-700">
                <Image
                  src="/Md-Tasnimul-Haque.jpg"
                  alt="Tasnimul Haque"
                  width={600}
                  height={799}
                  sizes="80px"
                  className="size-full rounded-full object-cover"
                />
              </div>
              <span className="absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full border-2 border-white bg-white text-amber-500 dark:border-slate-950 dark:bg-slate-900">
                <Heart className="size-4 shadow-sm" aria-hidden="true" />
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="size-4 shrink-0 text-violet-500"
                  aria-hidden="true"
                />
                <h2
                  id="tool-support-title"
                  className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl"
                >
                  Did this tool save you some time?
                </h2>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-[15px]">
                I’m{" "}
                <Link
                  href="https://www.facebook.com/tasnimulh.tas/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-brandColor dark:text-brandColor/90"
                >
                  Tasnimul Haque
                </Link>
                . I design and code every tool here, and keep them free with no
                sign-up. If one of them helped you today, a coffee helps me
                build the next one.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  `${toolCount} free tools`,
                  "No sign-up",
                  "Made by one developer",
                  "Browser-first",
                  "Privacy-first",
                  "Open-source",
                ].map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-slate-100 bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:border-slate-700/70 dark:bg-slate-800/80 dark:text-slate-300"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openSupportModal}
            className="group inline-flex shrink-0 items-center justify-center gap-3 rounded-lg bg-brandColor px-4 py-2 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brandColor focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brandColor active:translate-y-0 sm:text-lg lg:min-w-60 cursor-pointer"
          >
            <Heart
              className="size-4 fill-current opacity-70"
              aria-hidden="true"
            />
            <span>Support</span>
          </button>
        </div>
      </section>
    </div>
  );
}

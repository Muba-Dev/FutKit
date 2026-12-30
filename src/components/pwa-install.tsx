"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
}

const bannerClass = "fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom)+0.5rem)] left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-indigo-300/40 bg-[#1e1b4b] p-3 text-white shadow-xl md:bottom-5 md:left-auto md:right-5 md:translate-x-0";

export function PwaInstall() {
  const pathname = usePathname();
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    let serviceWorkerCleanup = () => {};
    setInstalled(isStandalone());
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalone());
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/study-worker.js").then((registration) => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              setUpdateReady(true);
            }
          });
        });
        const checkForUpdate = () => {
          if (navigator.onLine) void registration.update();
        };
        const checkVisibility = () => {
          if (document.visibilityState === "visible") checkForUpdate();
        };
        document.addEventListener("visibilitychange", checkVisibility);
        window.addEventListener("online", checkForUpdate);
        checkForUpdate();
        serviceWorkerCleanup = () => {
          document.removeEventListener("visibilitychange", checkVisibility);
          window.removeEventListener("online", checkForUpdate);
        };
      }).catch(() => {});
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      serviceWorkerCleanup();
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (pathname?.startsWith("/cbt/")) return null;

  if (installed || dismissed) {
    if (!updateReady || updateDismissed) return null;
    return <>
      <aside role="status" className={bannerClass}>
        <div className="min-w-0 flex-1"><p className="text-sm font-extrabold">FUTKIT update ready</p><p className="mt-0.5 text-xs text-indigo-100">Reload to use the newest study tools.</p></div>
        <button type="button" className="min-h-10 shrink-0 rounded-xl bg-[#d6af33] px-3 text-sm font-extrabold text-[#1e1b4b]" onClick={() => window.location.reload()}>Reload</button>
        <button type="button" aria-label="Dismiss update notice" className="min-h-10 min-w-8 rounded-xl text-xl leading-none text-indigo-100" onClick={() => setUpdateDismissed(true)}>×</button>
      </aside>
    </>;
  }

  if (!promptEvent && !isIos) return null;

  if (isIos) {
    return <>
      <aside role="status" className={bannerClass}>
        <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
          <div><p className="text-sm font-extrabold">Install FUTKIT on iPhone</p><p className="mt-1 text-xs leading-5 text-indigo-100">Open the Share menu, then choose “Add to Home Screen”.</p></div>
          <button type="button" aria-label="Dismiss install prompt" className="min-h-10 min-w-10 shrink-0 rounded-xl text-xl leading-none text-indigo-100" onClick={() => setDismissed(true)}>×</button>
        </div>
      </aside>
    </>;
  }

  return <>
    <aside
      role="status"
      aria-label="Install FUTKIT"
      className={bannerClass}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold">Install FUTKIT</p>
        <p className="mt-0.5 text-xs text-indigo-100">Open it quickly and study with offline notes.</p>
      </div>
      <button
        type="button"
        className="min-h-10 shrink-0 rounded-xl bg-[#d6af33] px-3 text-sm font-extrabold text-[#1e1b4b]"
        onClick={async () => {
          if (!promptEvent) return;
          await promptEvent.prompt();
          await promptEvent.userChoice;
          setPromptEvent(null);
        }}
      >
        Install
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        className="min-h-10 min-w-10 shrink-0 rounded-xl text-xl leading-none text-indigo-100"
        onClick={() => setDismissed(true)}
      >
        ×
      </button>
    </aside>
  </>;
}

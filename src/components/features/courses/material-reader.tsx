"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Icon } from "@/components/icons";
import { FutKitBadge } from "@/components/ui/futkit-badge";
import { saveLocal, stored } from "@/lib/demo-data";
import { btn, primary, quiet } from "@/lib/ui-styles";
import {
  getOfflineMaterials,
  getReadProgress,
  removeMaterialOffline,
  saveMaterialOffline,
  saveReadProgress,
  viewUrl,
  type OfflineMaterialEntry,
} from "@/lib/reader-offline";

type MaterialMeta = {
  id: string;
  title: string;
  courseCode: string;
  courseTitle: string;
  type: "note" | "past_question" | "revision";
  session: string | null;
  semester: "1st" | "2nd" | null;
  topic: string | null;
  sizeBytes: number | null;
  mimeType: string;
  verified: boolean;
  updatedAt: string | null;
};

type Mode = "pdf" | "docx" | "pptx" | "image" | "text" | "unsupported";

function fileSizeLabel(bytes: number | null | undefined) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function modeFor(meta: MaterialMeta): Mode {
  const mime = meta.mimeType.toLowerCase();
  if (mime === "application/pdf" || meta.title.toLowerCase().endsWith(".pdf")) return "pdf";
  if (mime.includes("wordprocessingml") || mime === "application/msword") return "docx";
  if (mime.includes("presentationml") || mime === "application/vnd.ms-powerpoint") return "pptx";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("text/")) return "text";
  return "unsupported";
}

function decodeXmlEntities(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function safeHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/href\s*=\s*("javascript:[^"]*"|'javascript:[^']*')/gi, "");
}

function formatUpdated(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export function MaterialReader({ materialId, courseCode }: { materialId: string; courseCode: string }) {
  const router = useRouter();
  const [meta, setMeta] = useState<MaterialMeta | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [online, setOnline] = useState(true);
  const [cached, setCached] = useState(false);
  const [savingOffline, setSavingOffline] = useState(false);
  const [offlineNotice, setOfflineNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [dark, setDark] = useState(false);

  // PDF state
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageSizes, setPageSizes] = useState<{ width: number; height: number }[]>([]);
  const [page, setPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [fitWidth, setFitWidth] = useState(true);
  const [containerWidth, setContainerWidth] = useState(900);
  const [searchText, setSearchText] = useState("");
  const [searchResult, setSearchResult] = useState("");
  const [searching, setSearching] = useState(false);

  // Non-PDF content
  const [docxHtml, setDocxHtml] = useState("");
  const [slides, setSlides] = useState<string[]>([]);
  const [plainText, setPlainText] = useState("");

  const scroller = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const renderTasks = useRef<Map<number, { cancel: () => void }>>(new Map());
  const navLock = useRef(0);
  const url = viewUrl(materialId);
  const backHref = `/courses/${encodeURIComponent(courseCode || "MTH101")}`;
  const effectiveScale = useMemo(() => {
    if (!fitWidth || !pageSizes[0]) return scale;
    return Math.max(0.5, Math.min(2.4, (containerWidth - 32) / pageSizes[0].width));
  }, [fitWidth, pageSizes, containerWidth, scale]);

  const metaRef = useRef<MaterialMeta | null>(null);
  metaRef.current = meta;
  const rememberProgress = useCallback((lastPage: number, totalPages: number) => {
    saveReadProgress(materialId, {
      lastPage,
      totalPages,
      lastReadAt: new Date().toISOString(),
      title: metaRef.current?.title,
      courseCode: metaRef.current?.courseCode || courseCode,
    });
  }, [materialId, courseCode]);

  const setUrlPage = useCallback((next: number) => {
    const current = new URL(window.location.href);
    current.searchParams.set("page", String(next));
    window.history.replaceState(window.history.state, "", `${current.pathname}${current.search}`);
  }, []);

  const goToPage = useCallback((next: number) => {
    if (!numPages) return;
    const clamped = Math.max(1, Math.min(numPages, next));
    navLock.current = Date.now() + 600;
    setPage(clamped);
    setUrlPage(clamped);
    rememberProgress(clamped, numPages);
    const element = pageRefs.current.get(clamped);
    if (element) element.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [numPages, rememberProgress, setUrlPage]);

  useEffect(() => {
    const saved = stored('dark', false);
    setDark(saved);
    document.documentElement.dataset.theme = saved ? 'dark' : 'light';
    return () => { delete document.documentElement.dataset.theme; };
  }, []);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  useEffect(() => {
    setCached(Boolean(getOfflineMaterials()[materialId]));
    let active = true;
    (async () => {
      try {
        const response = await fetch(`${url}?meta=1`, { cache: "no-store" });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || "Could not load file details.");
        }
        const data = (await response.json()) as MaterialMeta;
        if (!active) return;
        setMeta(data);
        setMode(modeFor(data));
      } catch (error) {
        if (!active) return;
        const saved = getOfflineMaterials()[materialId] as OfflineMaterialEntry | undefined;
        if (saved) {
          setMeta({
            id: saved.id,
            title: saved.title,
            courseCode: saved.courseCode || courseCode,
            courseTitle: "",
            type: "note",
            session: null,
            semester: null,
            topic: null,
            sizeBytes: saved.sizeBytes,
            mimeType: saved.title.toLowerCase().endsWith(".pdf") ? "application/pdf" : "application/octet-stream",
            verified: true,
            updatedAt: saved.cachedAt,
          });
          setMode(saved.title.toLowerCase().endsWith(".pdf") ? "pdf" : "unsupported");
          setOfflineNotice("Showing your offline copy while disconnected.");
        } else {
          setLoadError(error instanceof Error ? error.message : "Could not load file details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [materialId, url, courseCode]);

  // Load PDF document (pdf.js streams via the inline, Range-capable route).
  useEffect(() => {
    if (mode !== "pdf" || loading || loadError) return;
    let active = true;
    let task: { destroy: () => void; promise: Promise<PDFDocumentProxy> } | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        task = pdfjs.getDocument({
          url,
          cMapUrl: "/pdf-cmaps/",
          cMapPacked: true,
          isEvalSupported: false,
        });
        const doc = await task.promise;
        if (!active) { await doc.destroy(); return; }
        const sizes: { width: number; height: number }[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const p = await doc.getPage(n);
          const viewport = p.getViewport({ scale: 1 });
          sizes.push({ width: viewport.width, height: viewport.height });
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageSizes(sizes);
        const requested = Number(new URLSearchParams(window.location.search).get("page")) || 1;
        const saved = getReadProgress(materialId)?.lastPage ?? 1;
        const initial = Math.max(1, Math.min(doc.numPages, requested > 1 ? requested : saved));
        setPage(initial);
        setUrlPage(initial);
        rememberProgress(initial, doc.numPages);
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : "Could not open this PDF.");
      }
    })();
    return () => { active = false; task?.destroy(); };
  }, [mode, loading, loadError, url, materialId, setUrlPage, rememberProgress]);

  // Load DOCX text/HTML inline.
  useEffect(() => {
    if (mode !== "docx" || loading || loadError) return;
    let active = true;
    (async () => {
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error("Could not read this document.");
        const arrayBuffer = await response.arrayBuffer();
        const mammoth = await import("mammoth/mammoth.browser");
        const result = await mammoth.convertToHtml({ arrayBuffer });
        if (active) setDocxHtml(safeHtml(result.value));
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : "Could not open this document.");
      }
    })();
    return () => { active = false; };
  }, [mode, loading, loadError, url]);

  // Load PPTX slide text inline.
  useEffect(() => {
    if (mode !== "pptx" || loading || loadError) return;
    let active = true;
    (async () => {
      try {
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error("Could not read this presentation.");
        const JSZip = (await import("jszip")).default;
        const zip = await JSZip.loadAsync(await response.arrayBuffer());
        const paths = Object.keys(zip.files)
          .filter(path => /^ppt\/slides\/slide\d+\.xml$/.test(path))
          .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0]));
        const extracted: string[] = [];
        for (const path of paths) {
          const xml = await zip.file(path)!.async("string");
          const text = [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)]
            .map(match => decodeXmlEntities(match[1]))
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();
          if (text) extracted.push(text);
        }
        if (active) setSlides(extracted);
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : "Could not open this presentation.");
      }
    })();
    return () => { active = false; };
  }, [mode, loading, loadError, url]);

  // Load plain text inline.
  useEffect(() => {
    if (mode !== "text" || loading || loadError) return;
    let active = true;
    fetch(url, { cache: "no-store" })
      .then(r => r.ok ? r.text() : Promise.reject(new Error("Could not read this text file.")))
      .then(text => { if (active) setPlainText(text); })
      .catch(e => { if (active) setLoadError(e instanceof Error ? e.message : "Could not open file."); });
    return () => { active = false; };
  }, [mode, loading, loadError, url]);

  // Track reader container width for fit-to-width zoom.
  useEffect(() => {
    const element = scroller.current;
    if (!element || mode !== "pdf") return;
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width;
      if (width) setContainerWidth(width);
    });
    observer.observe(element);
    setContainerWidth(element.clientWidth);
    return () => observer.disconnect();
  }, [mode, pdfDoc]);

  // Render visible PDF pages only (keeps large PDFs responsive).
  const visiblePages = useMemo(() => {
    if (!numPages) return [];
    const start = Math.max(1, page - 1);
    const end = Math.min(numPages, page + 2);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [page, numPages]);

  useEffect(() => {
    if (!pdfDoc || !visiblePages.length) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    let cancelled = false;
    for (const n of visiblePages) {
      const canvas = pageRefs.current.get(n)?.querySelector("canvas");
      if (!canvas) continue;
      renderTasks.current.get(n)?.cancel();
      void pdfDoc.getPage(n).then(pdfPage => {
        if (cancelled || !canvas.isConnected) return;
        const viewport = pdfPage.getViewport({ scale: effectiveScale });
        const outputWidth = Math.floor(viewport.width * ratio);
        const outputHeight = Math.floor(viewport.height * ratio);
        if (canvas.width !== outputWidth || canvas.height !== outputHeight) {
          canvas.width = outputWidth;
          canvas.height = outputHeight;
        }
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        const context = canvas.getContext("2d");
        if (!context) return;
        const task = pdfPage.render({
          canvasContext: context,
          viewport,
          transform: [ratio, 0, 0, ratio, 0, 0],
        });
        renderTasks.current.set(n, task);
        task.promise.catch(() => {});
      }).catch(() => {});
    }
    return () => { cancelled = true; };
  }, [pdfDoc, visiblePages, effectiveScale]);

  // Update current page as the reader scrolls.
  useEffect(() => {
    if (!pdfDoc || !pageSizes.length) return;
    const element = scroller.current;
    if (!element) return;
    let frame = 0;
    const onScroll = () => {
      if (Date.now() < navLock.current) return;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const top = element.scrollTop + 120;
        let offset = 0;
        for (let n = 0; n < pageSizes.length; n++) {
          const height = Math.floor(pageSizes[n].height * effectiveScale) + 20;
          if (top < offset + height) {
            const current = n + 1;
            if (current !== page) {
              setPage(current);
              setUrlPage(current);
              rememberProgress(current, numPages);
            }
            return;
          }
          offset += height;
        }
      });
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => { element.removeEventListener("scroll", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, [pdfDoc, pageSizes, effectiveScale, page, numPages, setUrlPage, rememberProgress]);

  // Keyboard shortcuts for page/zoom navigation.
  useEffect(() => {
    if (mode !== "pdf") return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (event.key === "ArrowRight") { event.preventDefault(); goToPage(page + 1); }
      else if (event.key === "ArrowLeft") { event.preventDefault(); goToPage(page - 1); }
      else if (event.key === "+" || event.key === "=") { event.preventDefault(); setFitWidth(false); setScale(s => Math.min(2.5, +(s + 0.2).toFixed(2))); }
      else if (event.key === "-") { event.preventDefault(); setFitWidth(false); setScale(s => Math.max(0.5, +(s - 0.2).toFixed(2))); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, page, goToPage]);

  async function toggleOffline() {
    if (!meta) return;
    setOfflineNotice("");
    if (cached) {
      await removeMaterialOffline(materialId);
      setCached(false);
      setOfflineNotice("Removed from offline library on this device.");
      return;
    }
    setSavingOffline(true);
    try {
      await saveMaterialOffline({
        id: materialId,
        title: meta.title,
        courseCode: meta.courseCode || courseCode,
        sizeBytes: meta.sizeBytes,
      });
      setCached(true);
      setOfflineNotice("Saved offline. You can reopen this file without data.");
    } catch (error) {
      setOfflineNotice(error instanceof Error ? error.message : "Could not save offline.");
    } finally {
      setSavingOffline(false);
    }
  }

  async function copyPageLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function searchInFile(event: React.FormEvent) {
    event.preventDefault();
    const term = searchText.trim().toLowerCase();
    if (!pdfDoc || !term) return;
    setSearching(true);
    setSearchResult("");
    try {
      for (let n = 1; n <= pdfDoc.numPages; n++) {
        const p = await pdfDoc.getPage(n);
        const content = await p.getTextContent();
        const text = content.items.map(item => ("str" in item ? item.str : "")).join(" ").toLowerCase();
        if (text.includes(term)) {
          setSearchResult(`Found on page ${n}`);
          goToPage(n);
          return;
        }
      }
      setSearchResult("No text match found in this file.");
    } catch {
      setSearchResult("Search unavailable for this file.");
    } finally {
      setSearching(false);
    }
  }

  const metaLine = [
    meta?.courseCode || courseCode,
    meta?.topic,
    meta?.session,
    meta?.semester ? `${meta.semester} semester` : "",
    meta?.type === "past_question" ? "Past question" : meta?.type === "revision" ? "Revision sheet" : "Lecture notes",
    fileSizeLabel(meta?.sizeBytes),
  ].filter(Boolean).join(" · ");

  return <div data-theme={dark ? "dark" : "light"} className="flex h-[calc(100dvh-0px)] flex-col bg-canvas text-ink">
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 px-3 py-2.5 backdrop-blur sm:px-5">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={() => router.push(backHref)} aria-label={`Back to ${meta?.courseCode || courseCode}`}>
          <span className="rotate-180"><Icon name="arrow" size={16} /></span> <span className="hidden sm:inline">Back to {meta?.courseCode || courseCode}</span><span className="sm:hidden">Back</span>
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-extrabold sm:text-base">{meta?.title ?? "Opening file…"}</h1>
          <p className={`truncate text-[11px] sm:text-xs ${quiet}`}>{metaLine || "Loading file details…"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {meta?.verified && <FutKitBadge tone="green"><Icon name="check" size={14} /> Verified</FutKitBadge>}
          {mode === "pdf" && pdfDoc && <>
            <div className="flex items-center gap-1 rounded-xl border border-line bg-paper px-1">
              <button type="button" className="min-h-9 px-2 text-sm font-extrabold disabled:opacity-40" aria-label="Previous page" disabled={page <= 1} onClick={() => goToPage(page - 1)}>‹</button>
              <span className="min-w-[76px] text-center text-xs font-bold">Page {page} of {numPages}</span>
              <button type="button" className="min-h-9 px-2 text-sm font-extrabold disabled:opacity-40" aria-label="Next page" disabled={page >= numPages} onClick={() => goToPage(page + 1)}>›</button>
            </div>
            <div className="hidden items-center gap-1 rounded-xl border border-line bg-paper px-1 md:flex">
              <button type="button" className="min-h-9 px-2 text-sm font-extrabold" aria-label="Zoom out" onClick={() => { setFitWidth(false); setScale(s => Math.max(0.5, +(effectiveScale - 0.2).toFixed(2))); }}>−</button>
              <span className="min-w-[44px] text-center text-xs font-bold">{Math.round(effectiveScale * 100)}%</span>
              <button type="button" className="min-h-9 px-2 text-sm font-extrabold" aria-label="Zoom in" onClick={() => { setFitWidth(false); setScale(s => Math.min(2.5, +(effectiveScale + 0.2).toFixed(2))); }}>+</button>
              <button type="button" className={`min-h-9 rounded-lg px-2 text-xs font-extrabold ${fitWidth ? "bg-soft" : ""}`} onClick={() => setFitWidth(true)}>Fit</button>
            </div>
            <button type="button" className={btn} onClick={copyPageLink} aria-label="Copy link to this page">{copied ? "Copied" : "Copy page link"}</button>
          </>}
          <button type="button" className={btn} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} onClick={() => { const next = !dark; setDark(next); saveLocal('dark', next); document.documentElement.dataset.theme = next ? 'dark' : 'light'; }}>
            <Icon name={dark ? "sun" : "moon"} size={15} />
          </button>
          <button type="button" className={btn} disabled={savingOffline || !meta} onClick={() => void toggleOffline()} aria-pressed={cached}>
            <Icon name={cached ? "check" : "download"} size={15} />
            {savingOffline ? "Saving…" : cached ? "Saved offline" : "Save offline"}
          </button>
          <a className={primary} href={`/api/materials/${materialId}/download`}><Icon name="download" size={15} /> Download</a>
        </div>
      </div>
      {mode === "pdf" && pdfDoc && <form onSubmit={e => void searchInFile(e)} className="mx-auto mt-2 flex max-w-[1280px] items-center gap-2">
        <input className="min-h-8 w-full max-w-xs rounded-lg border border-line bg-paper px-2.5 text-xs" placeholder="Find text in this file…" value={searchText} onChange={e => setSearchText(e.target.value)} aria-label="Find text in file" />
        <button type="submit" className="min-h-8 rounded-lg border border-line bg-soft px-2.5 text-xs font-bold" disabled={searching || !searchText.trim()}>{searching ? "Searching…" : "Find"}</button>
        {searchResult && <span role="status" className="text-xs font-bold text-muted">{searchResult}</span>}
      </form>}
    </header>

    <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain px-2 pb-28 pt-3 sm:px-5">
      {offlineNotice && <p role="status" className="mx-auto mb-3 max-w-[1100px] rounded-xl bg-soft px-3 py-2 text-xs font-bold">{offlineNotice}</p>}
      {!online && !cached && <div role="status" className="mx-auto mb-3 max-w-[1100px] rounded-xl bg-warm px-3 py-2 text-xs font-bold text-warm-ink">You’re offline and this file is not saved on this device. Reconnect to read it or use Save offline next time.</div>}

      {loading && <div className="mx-auto grid max-w-[1100px] gap-4" aria-label="Loading file">
        <div className="h-6 w-1/3 animate-pulse rounded bg-soft" />
        <div className="mx-auto h-[70dvh] w-full max-w-[820px] animate-pulse rounded-2xl bg-soft" />
      </div>}

      {loadError && <div className="mx-auto mt-10 max-w-md rounded-2xl border border-line bg-paper p-5 text-center shadow-sm">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-warm text-warm-ink"><Icon name="offline" /></span>
        <h2 className="mt-3 text-lg font-extrabold">Couldn’t open this file</h2>
        <p className={`mt-1 ${quiet}`}>{loadError}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" className={primary} onClick={() => window.location.reload()}>Retry</button>
          <a className={btn} href={`/api/materials/${materialId}/download`}>Download instead</a>
          <button type="button" className={btn} onClick={() => router.push(backHref)}>Back to course</button>
        </div>
      </div>}

      {!loading && !loadError && mode === "pdf" && pdfDoc && <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-3">
        {visiblePages.map(n => <div
          key={n}
          data-page={n}
          ref={element => { if (element) pageRefs.current.set(n, element); else pageRefs.current.delete(n); }}
          className="w-full overflow-x-auto rounded-xl bg-paper p-1 shadow-sm"
          style={{ minHeight: `${Math.floor((pageSizes[n - 1]?.height ?? 800) * effectiveScale)}px` }}
        >
          <canvas className="mx-auto block" aria-label={`Page ${n} of ${numPages}`} />
        </div>)}
        <div className="flex items-center gap-2 pb-4">
          <button type="button" className={btn} disabled={page <= 1} onClick={() => goToPage(page - 1)}>Previous page</button>
          <span className="text-xs font-bold">{page} / {numPages}</span>
          <button type="button" className={btn} disabled={page >= numPages} onClick={() => goToPage(page + 1)}>Next page</button>
        </div>
      </div>}

      {!loading && !loadError && mode === "docx" && <article className="mx-auto max-w-[820px] rounded-2xl border border-line bg-paper p-5 sm:p-9">
        {docxHtml ? <div className="reader-prose text-sm leading-7" dangerouslySetInnerHTML={{ __html: docxHtml }} /> : <p className={quiet}>This document has no readable text.</p>}
      </article>}

      {!loading && !loadError && mode === "pptx" && <div className="mx-auto grid max-w-[900px] gap-3">
        {slides.length === 0 ? <p className={`${quiet} text-center`}>No readable slide text found in this presentation.</p> : slides.map((text, i) => <article key={i} className="rounded-2xl border border-line bg-paper p-5 sm:p-7">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-muted">Slide {i + 1}</p>
          <p className="whitespace-pre-line text-sm leading-7">{text}</p>
        </article>)}
      </div>}

      {!loading && !loadError && mode === "image" && <div className="mx-auto max-w-[1000px] overflow-x-auto rounded-2xl border border-line bg-paper p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={meta?.title ?? "Study material"} className="mx-auto max-w-none" style={{ width: `${Math.round(effectiveScale * 100)}%` }} />
      </div>}

      {!loading && !loadError && mode === "text" && <pre className="mx-auto max-w-[820px] overflow-x-auto whitespace-pre-wrap rounded-2xl border border-line bg-paper p-5 text-sm leading-7">{plainText}</pre>}

      {!loading && !loadError && mode === "unsupported" && <div className="mx-auto mt-10 max-w-md rounded-2xl border border-line bg-paper p-5 text-center">
        <h2 className="text-lg font-extrabold">Inline preview isn’t available for this format</h2>
        <p className={`mt-1 ${quiet}`}>Download the file to view it, or switch to a PDF version if an administrator has uploaded one.</p>
        <a className={`${primary} mt-4`} href={`/api/materials/${materialId}/download`}>Download file</a>
      </div>}
    </div>
  </div>;
}

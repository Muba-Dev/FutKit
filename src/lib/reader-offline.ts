"use client";

export const MATERIAL_CACHE = "futkit-materials-v1";
export const READER_OFFLINE_KEY = "futkit-reader-offline";
export const READER_PROGRESS_KEY = "futkit-read-progress";

export type OfflineMaterialEntry = {
  id: string;
  title: string;
  courseCode: string;
  sizeBytes: number | null;
  cachedAt: string;
};

export type ReadProgress = {
  lastPage: number;
  totalPages: number;
  lastReadAt: string;
  title?: string;
  courseCode?: string;
};

export function viewUrl(id: string) {
  return `/api/materials/${encodeURIComponent(id)}/view`;
}

function readMap<T>(key: string): Record<string, T> {
  try {
    const raw = window.localStorage.getItem(key);
    const value = raw ? JSON.parse(raw) : {};
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function writeMap<T>(key: string, value: Record<string, T>) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private browsing: cache still works, index does not.
  }
}

export function getOfflineMaterials(): Record<string, OfflineMaterialEntry> {
  return readMap<OfflineMaterialEntry>(READER_OFFLINE_KEY);
}

export function isMaterialCached(id: string): boolean {
  return Boolean(getOfflineMaterials()[id]);
}

/** Explicitly cache the full inline file response so the reader works offline. */
export async function saveMaterialOffline(entry: Omit<OfflineMaterialEntry, "cachedAt">): Promise<void> {
  if (!("caches" in window)) throw new Error("This browser does not support offline caching.");
  const response = await fetch(viewUrl(entry.id), { cache: "no-store" });
  if (!response.ok) throw new Error("Could not fetch the file for offline saving. Check your connection.");
  const cache = await caches.open(MATERIAL_CACHE);
  await cache.put(viewUrl(entry.id), response.clone());
  const next = { ...getOfflineMaterials(), [entry.id]: { ...entry, cachedAt: new Date().toISOString() } };
  writeMap(READER_OFFLINE_KEY, next);
}

export async function removeMaterialOffline(id: string): Promise<void> {
  if ("caches" in window) {
    const cache = await caches.open(MATERIAL_CACHE);
    await cache.delete(viewUrl(id));
  }
  const next = { ...getOfflineMaterials() };
  delete next[id];
  writeMap(READER_OFFLINE_KEY, next);
}

export function getReadProgress(id: string): ReadProgress | null {
  return readMap<ReadProgress>(READER_PROGRESS_KEY)[id] ?? null;
}

export function saveReadProgress(id: string, progress: ReadProgress): void {
  writeMap(READER_PROGRESS_KEY, { ...readMap<ReadProgress>(READER_PROGRESS_KEY), [id]: progress });
}

export type ResumeTarget = {
  id: string;
  title: string;
  courseCode: string;
  lastPage: number;
  totalPages: number;
  lastReadAt: string;
};

/** Most recently opened full file, for the returning-user dashboard. */
export function getResumeTarget(): ResumeTarget | null {
  const progress = readMap<ReadProgress>(READER_PROGRESS_KEY);
  const offline = getOfflineMaterials();
  let best: ResumeTarget | null = null;
  for (const [id, entry] of Object.entries(progress)) {
    if (!entry || !Number.isFinite(entry.lastPage) || !entry.lastReadAt) continue;
    if (!best || entry.lastReadAt > best.lastReadAt) {
      const saved = offline[id];
      best = {
        id,
        title: entry.title ?? saved?.title ?? "Study file",
        courseCode: entry.courseCode ?? saved?.courseCode ?? "",
        lastPage: entry.lastPage,
        totalPages: entry.totalPages,
        lastReadAt: entry.lastReadAt,
      };
    }
  }
  return best;
}

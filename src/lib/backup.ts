export const BACKUP_VERSION = 1;
export const LAST_BACKUP_KEY = "futkit:last-backup";
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export type BackupPayload = {
  app: "FUTKIT";
  version: number;
  exportedAt: string;
  data: Record<string, unknown>;
};

type SimpleStorage = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;

function isFutkitKey(key: string) {
  return key.startsWith("futkit:") || key.startsWith("fut-study:");
}

export function collectBackup(storage: SimpleStorage, now = new Date()): BackupPayload {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !isFutkitKey(key)) continue;
    const raw = storage.getItem(key);
    if (raw === null) continue;
    try {
      data[key] = JSON.parse(raw);
    } catch {
      data[key] = raw;
    }
  }
  return { app: "FUTKIT", version: BACKUP_VERSION, exportedAt: now.toISOString(), data };
}

export function parseBackup(text: string): BackupPayload {
  if (text.length > MAX_BACKUP_BYTES) throw new Error("Backup file is too large (maximum 5 MB).");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This is not a valid FUTKIT backup file.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("This is not a valid FUTKIT backup file.");
  }
  const payload = parsed as Partial<BackupPayload>;
  if (payload.app !== "FUTKIT" || !Number.isInteger(payload.version) || (payload.version ?? 0) > BACKUP_VERSION) {
    throw new Error("This backup was not created by a compatible version of FUTKIT.");
  }
  if (!payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
    throw new Error("Backup data is missing or malformed.");
  }
  for (const [key, value] of Object.entries(payload.data)) {
    if (!isFutkitKey(key)) throw new Error(`Backup contains an unsupported storage key: ${key}`);
    if (JSON.stringify(value).length > 2 * 1024 * 1024) {
      throw new Error(`Backup entry ${key} is too large.`);
    }
  }
  return { app: "FUTKIT", version: payload.version!, exportedAt: typeof payload.exportedAt === "string" ? payload.exportedAt : "", data: payload.data };
}

/** Restores FUTKIT keys only, leaving unrelated site storage untouched. */
export function applyBackup(payload: BackupPayload, storage: SimpleStorage): number {
  const existing: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && isFutkitKey(key)) existing.push(key);
  }
  for (const key of existing) storage.removeItem(key);
  for (const [key, value] of Object.entries(payload.data)) {
    storage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  }
  return Object.keys(payload.data).length;
}

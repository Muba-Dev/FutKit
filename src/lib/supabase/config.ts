const PLACEHOLDERS = new Set([
  '',
  'your-anon-key',
  'your-service-role-key',
  'https://YOUR_PROJECT_REF.supabase.co',
]);

function clean(value: string | undefined): string {
  return (value ?? '').trim();
}

export function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const url = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (PLACEHOLDERS.has(url) || PLACEHOLDERS.has(anonKey)) return null;
  if (!/^https?:\/\/.+/.test(url)) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function getServiceRoleKey(): string | null {
  const key = clean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  return PLACEHOLDERS.has(key) ? null : key;
}

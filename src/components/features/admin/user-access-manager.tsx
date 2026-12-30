"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { FutKitBadge } from "@/components/ui/futkit-badge";
import { card, field, quiet } from "@/lib/ui-styles";

type ManagedUser = {
  id: string;
  email: string | null;
  role: "student" | "rep" | "admin";
  createdAt: string;
};

export function UserAccessManager({ currentUserId }: { currentUserId: string | null }) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/users?page=${page}`, { cache: "no-store" });
      const result = await response.json() as { users?: ManagedUser[]; page?: number; hasMore?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not load accounts.");
      setUsers(result.users ?? []);
      setHasMore(result.hasMore ?? false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load accounts.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function changeRole(user: ManagedUser, role: ManagedUser["role"]) {
    setBusyUserId(user.id);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, role }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update account access.");
      setUsers(previous => previous.map(item => item.id === user.id ? { ...item, role } : item));
      setNotice(`Access updated for ${user.email ?? "the selected account"}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update account access.");
    } finally {
      setBusyUserId("");
    }
  }

  return (
    <section className={card} aria-labelledby="account-access-heading">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-soft text-brand-active"><Icon name="user" size={18} /></span>
            <h2 id="account-access-heading" className="text-lg font-extrabold">Account access</h2>
          </div>
          <p className={`mt-2 text-sm ${quiet}`}>Assign administrator access to trusted accounts. Legacy course-rep accounts have no upload rights and can be changed to Student or Admin.</p>
        </div>
        <FutKitBadge tone="neutral">Page {page}</FutKitBadge>
      </div>
      {error && <p role="alert" className="mb-3 rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{error}</p>}
      {notice && <p role="status" className="mb-3 rounded-xl bg-success p-3 text-sm font-bold text-success-ink">{notice}</p>}
      {loading ? <p className={quiet}>Loading accounts…</p> : users.length === 0 ? <p className={quiet}>No accounts are available to manage.</p> : (
        <ul className="divide-y divide-line">
          {users.map(user => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
              <div className="min-w-0">
                <p className="break-all text-sm font-bold">{user.email ?? "Email unavailable"}</p>
                <p className="mt-0.5 font-mono text-[11px] text-muted">{user.id}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <label className="sr-only" htmlFor={`user-role-${user.id}`}>Role for {user.email ?? user.id}</label>
                <select
                  id={`user-role-${user.id}`}
                  className={`${field} min-h-10 w-32 py-1 text-sm`}
                  value={user.role}
                  disabled={user.id === currentUserId || busyUserId === user.id}
                  onChange={event => void changeRole(user, event.target.value as ManagedUser["role"])}
                >
                  <option value="student">Student</option>
                  <option value="rep" disabled>Legacy rep · no upload access</option>
                  <option value="admin">Admin</option>
                </select>
                {busyUserId === user.id && <span className="text-xs font-bold text-muted">Saving…</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex justify-end gap-2 border-t border-line pt-3">
        <button type="button" className="min-h-10 rounded-xl border border-line px-3 text-sm font-bold disabled:opacity-50" disabled={loading || page === 1} onClick={() => setPage(current => current - 1)}>Previous</button>
        <button type="button" className="min-h-10 rounded-xl border border-line px-3 text-sm font-bold disabled:opacity-50" disabled={loading || !hasMore} onClick={() => setPage(current => current + 1)}>Next</button>
      </div>
      <p className={`mt-3 border-t border-line pt-3 text-xs ${quiet}`}>You cannot change your own access. Keep at least one administrator account active.</p>
    </section>
  );
}

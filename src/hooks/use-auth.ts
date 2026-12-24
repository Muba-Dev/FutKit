"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient, type SupabaseBrowserClient } from "@/lib/supabase/client";
import { getAuthProfile, type AuthProfile } from "@/lib/supabase/queries";
import type { Role } from "@/types";

export type AuthState = {
  configured: boolean;
  client: SupabaseBrowserClient | null;
  loading: boolean;
  userId: string | null;
  email: string | null;
  profile: AuthProfile | null;
  error: string | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useAuth(): AuthState {
  const [client] = useState(() => createClient());
  const [loading, setLoading] = useState(() => !!client);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!client) return;
    const { data: { user } } = await client.auth.getUser();
    setUserId(user?.id ?? null);
    setEmail(user?.email ?? null);
    setProfile(user ? await getAuthProfile(client) : null);
    setLoading(false);
  }, [client]);

  useEffect(() => {
    if (!client) return;
    void refresh();
    const { data: subscription } = client.auth.onAuthStateChange(() => {
      void refresh();
    });
    return () => subscription.subscription.unsubscribe();
  }, [client, refresh]);

  const signIn = useCallback(async (address: string, password: string) => {
    if (!client) return "Supabase is not configured yet.";
    setError(null);
    const { error: signInError } = await client.auth.signInWithPassword({ email: address.trim(), password });
    if (signInError) {
      setError(signInError.message);
      return signInError.message;
    }
    await refresh();
    return null;
  }, [client, refresh]);

  const signUp = useCallback(async (address: string, password: string) => {
    if (!client) return "Supabase is not configured yet.";
    setError(null);
    const { error: signUpError } = await client.auth.signUp({ email: address.trim(), password });
    if (signUpError) {
      setError(signUpError.message);
      return signUpError.message;
    }
    await refresh();
    return null;
  }, [client, refresh]);

  const signOut = useCallback(async () => {
    if (!client) return;
    await client.auth.signOut();
    setProfile(null);
    setUserId(null);
    setEmail(null);
  }, [client]);

  return {
    configured: !!client,
    client,
    loading,
    userId,
    email,
    profile,
    error,
    signIn,
    signUp,
    signOut,
    refresh,
  };
}

export function hasRole(role: Role | undefined, allowed: Role[]): boolean {
  return !!role && allowed.includes(role);
}

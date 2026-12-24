"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { saveLocal, stored } from '@/lib/demo-data';
import {
  calculateGpaSummary,
  createCourse,
  defaultGpaState,
  formatGpaSummary,
  gpaSavedKey,
  gpaScopeKey,
  gpaStorageKey,
  MAX_COURSE_UNITS,
  MAX_PRIOR_UNITS,
  parseNonNegativeNumber,
  predictRequiredGpa,
  sanitizeGpaState,
  type GpaCourse,
  type GpaGrade,
  type GpaPrior,
  type GpaScope,
  type GpaState,
  type GpaTarget,
  type RetakePolicyMode,
} from '@/lib/gpa';

export type GpaMessage = { tone: 'success' | 'error' | 'info'; text: string } | null;

type StoredSnapshot = { savedAt?: string; state?: GpaState };

function readSavedAt(scope: GpaScope): string | null {
  const snapshot = stored<StoredSnapshot>(gpaSavedKey(scope), {});
  return typeof snapshot?.savedAt === 'string' ? snapshot.savedAt : null;
}

function removeKeys(scope: GpaScope) {
  try {
    localStorage.removeItem(gpaStorageKey(scope));
    localStorage.removeItem(gpaSavedKey(scope));
  } catch {
    // Storage may be blocked; the in-memory reset still applies.
  }
}

export function useGpaCalculator(scope: GpaScope) {
  const [state, setState] = useState<GpaState>(() =>
    sanitizeGpaState(stored(gpaStorageKey(scope), defaultGpaState()))
  );
  const [savedAt, setSavedAt] = useState<string | null>(() => readSavedAt(scope));
  const [message, setMessage] = useState<GpaMessage>(null);
  const [storageError, setStorageError] = useState('');
  const scopeRef = useRef(gpaScopeKey(scope));

  const scopeDep = `${scope.school}|${scope.department}|${scope.level}|${scope.semester}`;
  useEffect(() => {
    const key = gpaScopeKey(scope);
    if (key === scopeRef.current) return;
    scopeRef.current = key;
    setState(sanitizeGpaState(stored(gpaStorageKey(scope), defaultGpaState())));
    setSavedAt(readSavedAt(scope));
    setMessage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeDep]);

  useEffect(() => {
    setStorageError(saveLocal(gpaStorageKey(scope), state));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, scopeDep]);

  const summary = useMemo(() => calculateGpaSummary(state), [state]);
  const prediction = useMemo(
    () => predictRequiredGpa(summary, state.target.cgpa, state.target.remainingUnits),
    [summary, state.target.cgpa, state.target.remainingUnits]
  );

  const updateCourse = useCallback((id: string, patch: Partial<GpaCourse>) => {
    setState(prev => ({
      ...prev,
      courses: prev.courses.map(course => (course.id === id ? { ...course, ...patch } : course)),
    }));
  }, []);

  const setCourseUnits = useCallback((id: string, raw: string) => {
    const digits = raw.replace(/[^\d]/g, '').slice(0, 2);
    const clamped = digits === '' ? '' : String(Math.min(MAX_COURSE_UNITS, Number(digits)));
    updateCourse(id, { units: clamped });
  }, [updateCourse]);

  const addCourse = useCallback(() => {
    setState(prev => ({ ...prev, courses: [...prev.courses, createCourse()] }));
  }, []);

  const removeCourse = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      courses: prev.courses.length > 1
        ? prev.courses.filter(course => course.id !== id)
        : [createCourse()],
    }));
  }, []);

  const updatePrior = useCallback((patch: Partial<GpaPrior>) => {
    setState(prev => ({ ...prev, prior: { ...prev.prior, ...patch } }));
  }, []);

  const updateTarget = useCallback((patch: Partial<GpaTarget>) => {
    setState(prev => ({ ...prev, target: { ...prev.target, ...patch } }));
  }, []);

  const updateRetakePolicy = useCallback((retakePolicy: RetakePolicyMode) => {
    setState(prev => ({ ...prev, retakePolicy }));
  }, []);

  const reset = useCallback(() => {
    removeKeys(scope);
    setState(defaultGpaState());
    setSavedAt(null);
    setMessage({ tone: 'info', text: `Calculator reset for ${scope.level} · ${scope.semester} semester.` });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeDep]);

  const saveToHub = useCallback(() => {
    const timestamp = new Date().toISOString();
    const error = saveLocal(gpaSavedKey(scope), { savedAt: timestamp, state });
    if (error) {
      setMessage({ tone: 'error', text: error });
      return;
    }
    setSavedAt(timestamp);
    setMessage({ tone: 'success', text: 'Saved to your Hub on this device.' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, scopeDep]);

  const summaryText = useMemo(
    () => formatGpaSummary(state, summary, prediction, scope),
    [state, summary, prediction, scope.school, scope.department, scope.level, scope.semester]
  );

  const copySummary = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = summaryText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!ok) throw new Error('Copy not supported');
      }
      setMessage({ tone: 'success', text: 'Summary copied to clipboard.' });
    } catch {
      setMessage({ tone: 'error', text: 'Could not copy automatically. Use Download .txt instead.' });
    }
  }, [summaryText]);

  const downloadSummary = useCallback(() => {
    try {
      const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `futkit-gpa-${gpaScopeKey(scope)}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setMessage({ tone: 'success', text: 'Summary downloaded as a text file.' });
    } catch {
      setMessage({ tone: 'error', text: 'Could not download the summary on this browser.' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summaryText, scopeDep]);

  return {
    state,
    summary,
    prediction,
    summaryText,
    savedAt,
    message,
    storageError,
    setMessage,
    updateCourse,
    setCourseUnits,
    addCourse,
    removeCourse,
    updatePrior,
    updateTarget,
    updateRetakePolicy,
    reset,
    saveToHub,
    copySummary,
    downloadSummary,
  };
}

export type GpaCalculator = ReturnType<typeof useGpaCalculator>;
export type { GpaGrade, GpaScope, GpaState };
export { parseNonNegativeNumber };

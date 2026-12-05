'use client';
import { useEffect, useState } from 'react';
import { api } from './store';
import type { Settings } from './types';
import { SEED_SETTINGS } from './seed';

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = [], initial?: T) {
  const [data, setData] = useState<T | undefined>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setLoading(true);
    fn().then(d => live && (setData(d), setError(null)))
      .catch(e => live && setError(e?.message || 'Something went wrong'))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { data, loading, error, reload: () => setTick(t => t + 1), setData };
}

export function useSettings(): Settings {
  const { data } = useAsync(() => api.settings.get(), [], SEED_SETTINGS);
  return data ?? SEED_SETTINGS;
}

'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
export class ApiError extends Error { constructor(readonly status: number, message: string) { super(message); } }
export async function request<T>(url: string, data?: unknown, method = 'POST', signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method: data === undefined ? 'GET' : method, cache: 'no-store', signal,
      ...(data === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }) });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError(0, 'Connection lost. Your entries are still here. Try again.');
  }
  const value = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, value.error || value.message || 'Request failed. Try again.');
  return value as T;
}
export function useResource<T>(url: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<ApiError>();
  const controller = useRef<AbortController | null>(null);
  const reload = useCallback(async () => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    try {
      const next = await request<T>(url, undefined, 'GET', current.signal);
      if (!current.signal.aborted) { setData(next); setError(undefined); }
    } catch (e) { if (!current.signal.aborted) setError(e as ApiError); }
  }, [url]);
  useEffect(() => { setData(undefined); setError(undefined); void reload(); return () => controller.current?.abort(); }, [reload]);
  return { data, error, reload };
}
export function message(error: unknown) { return error instanceof Error ? error.message : 'Please try again.'; }

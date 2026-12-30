"use client";

import { useEffect, useState } from "react";

type Snapshot<T> = { url: string; revision: number; data?: T; failed: boolean };

// Retain a failed refresh's last successful response only for the same market.
export function useSnapshot<T>(url: string, revision: number) {
  const [result, setResult] = useState<Snapshot<T>>();
  const current = result?.url === url ? result : undefined;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw Error("Market snapshot unavailable");
        const data = await response.json() as T;
        if (!controller.signal.aborted) setResult({ url, revision, data, failed: false });
      } catch {
        if (!controller.signal.aborted) setResult((previous) => ({
          url, revision, failed: true, data: previous?.url === url ? previous.data : undefined
        }));
      }
    }
    void load();
    return () => controller.abort();
  }, [url, revision]);
  return { data: current?.data, failed: current?.failed, loading: current?.revision !== revision };
}

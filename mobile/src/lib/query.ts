import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MobileApi } from "@/lib/mobile/contract";
import { call, Failure, type FailureKind } from "./api";

// What each screen last showed, so going back is instant. Memory only: students' details aren't written to the phone.
const cache = new Map<string, unknown>();
export const clearCache = () => cache.clear();

type Result<K extends keyof MobileApi> = Awaited<ReturnType<MobileApi[K]>>;

/** Reads from the laptop each time the screen comes into view. `again` changes to read once more. */
export function useQuery<K extends keyof MobileApi>(op: K, args: Parameters<MobileApi[K]>, again?: unknown) {
  const key = JSON.stringify([op, args]);
  const [state, setState] = useState<{ key: string; data: Result<K> | undefined; failure: FailureKind | null }>({ key, data: cache.get(key) as Result<K> | undefined, failure: null });
  const latest = useRef(0);
  const refetch = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const data = await call(op, ...(JSON.parse(key) as [K, Parameters<MobileApi[K]>])[1]);
      cache.set(key, data);
      if (mine === latest.current) setState({ key, data, failure: null });
    } catch (error) {
      if (!(error instanceof Failure)) throw error;
      if (mine === latest.current) setState({ key, data: cache.get(key) as Result<K> | undefined, failure: error.kind });
    }
  }, [op, key]);

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else void refetch();
  }, [again, refetch]);

  // While a new question is being read, the answer to the old one must not show under it.
  return state.key === key ? { data: state.data, failure: state.failure, refetch } : { data: cache.get(key) as Result<K> | undefined, failure: null, refetch };
}

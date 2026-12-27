import { useCallback, useEffect, useRef, useState } from 'react';
import { useHadithStore } from '@/src/stores/hadith.store';

const memory = new Map<string, unknown>();

/**
 * Loads something once and remembers it, so going back never reloads. With `keep`, the last good answer is
 * also saved on the phone and shown at once, even offline.
 */
export function useRemote<T>(key: string, load: () => Promise<T>, keep = false) {
  const read = () => (memory.get(key) ?? (keep ? useHadithStore.getState().saved[key] : undefined)) as T | undefined;
  const [state, setState] = useState<{ key: string; data?: T; failed: boolean }>(() => ({ key, data: read(), failed: false }));
  const latest = useRef(load);
  latest.current = load;

  const refresh = useCallback(() => {
    let active = true;
    setState({ key, data: read(), failed: false });
    if (!memory.has(key)) {
      latest.current().then(
        (data) => {
          memory.set(key, data);
          if (keep) useHadithStore.getState().save(key, data);
          if (active) setState({ key, data, failed: false });
        },
        () => active && setState((current) => ({ ...current, failed: true }))
      );
    }
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, keep]);
  useEffect(refresh, [refresh]);

  const data = state.key === key ? state.data : read();
  const failed = state.key === key && state.failed && data === undefined;
  return { data, failed, loading: data === undefined && !failed, retry: () => void refresh() };
}

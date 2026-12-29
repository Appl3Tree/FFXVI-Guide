import { useEffect, useState } from 'react';

async function release(lock: WakeLockSentinel) {
  try {
    await lock.release();
  } catch {
    // The browser may already have released it when the page hid.
  }
}

export function useWakeLock(enabled: boolean) {
  const supported = typeof navigator !== 'undefined' && Boolean(navigator.wakeLock);
  const [status, setStatus] = useState<'waiting' | 'active' | 'unavailable'>('waiting');

  useEffect(() => {
    if (!enabled || !supported) return;
    let cancelled = false;
    let requesting = false;
    let lock: WakeLockSentinel | undefined;

    const acquire = async () => {
      if (cancelled || requesting || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      requesting = true;
      setStatus('waiting');
      try {
        const next = await navigator.wakeLock?.request('screen');
        if (!next) return;
        if (cancelled || document.visibilityState !== 'visible') {
          await release(next);
          return;
        }
        lock = next;
        next.addEventListener('release', () => {
          if (lock === next) {
            lock = undefined;
            if (!cancelled) setStatus('waiting');
          }
        }, { once: true });
        setStatus(next.released ? 'waiting' : 'active');
      } catch {
        if (!cancelled) setStatus('unavailable');
      } finally {
        requesting = false;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void acquire();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    void acquire();
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (lock && !lock.released) void release(lock);
    };
  }, [enabled, supported]);

  return {
    supported,
    active: enabled && status === 'active',
    error: enabled && status === 'unavailable',
  };
}

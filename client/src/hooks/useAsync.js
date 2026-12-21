import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async operation and handles loading/error/data/abort state.
 */
export function useAsync(operation, { immediate = false } = {}) {
  const operationRef = useRef(operation);
  operationRef.current = operation;
  const activeRef = useRef(null);
  const [data, setData] = useState(undefined);
  const [error, setError] = useState(undefined);
  const [loading, setLoading] = useState(immediate);

  const run = useCallback(async (...args) => {
    activeRef.current?.abort();
    const controller = new AbortController();
    activeRef.current = controller;
    setLoading(true);
    setError(undefined);

    try {
      const result = await operationRef.current(...args, {
        signal: controller.signal,
      });
      if (!controller.signal.aborted) setData(result);
      return result;
    } catch (caught) {
      if (!controller.signal.aborted) setError(caught);
      throw caught;
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!immediate) return undefined;
    void run().catch(() => {});
    return () => activeRef.current?.abort();
  }, [immediate, run]);

  return { data, error, loading, run };
}

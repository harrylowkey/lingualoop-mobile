import { useRef, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getEnrichment } from '../api/feed';
import { POLLING_INTERVAL_MS, ENRICHMENT_TIMEOUT_MS } from '../utils/constants';

export function useEnrichment(wordId: string) {
  const startTimeRef = useRef<number>(Date.now());
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
    setTimedOut(false);
  }, [wordId]);

  const query = useQuery({
    queryKey: ['enrichment', wordId],
    queryFn: async () => {
      const response = await getEnrichment(wordId);

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data;
    },
    enabled: Boolean(wordId),
    refetchInterval: (query) => {
      if (timedOut) return false;
      const data = query.state.data;
      if (data?.status === 'pending') return POLLING_INTERVAL_MS;
      return false;
    },
  });

  useEffect(() => {
    if (query.data?.status !== 'pending') return;

    const elapsed = Date.now() - startTimeRef.current;
    if (elapsed > ENRICHMENT_TIMEOUT_MS) {
      setTimedOut(true);
      return;
    }

    const remaining = ENRICHMENT_TIMEOUT_MS - elapsed;
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, remaining);

    return () => clearTimeout(timer);
  }, [query.data?.status, query.dataUpdatedAt]);

  return {
    ...query,
    isTimedOut: timedOut,
  };
}

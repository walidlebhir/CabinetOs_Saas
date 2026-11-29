import { useCallback, useEffect, useState } from 'react';

import { getMyRendezvous } from '@/services/rendezvous/rendezvous.api';
import type { Rendezvous } from '@/types/rendezvous';

const LOAD_ERROR = 'Impossible de charger vos rendez-vous.';

export function useRendezvous() {
  const [rendezvous, setRendezvous] = useState<Rendezvous[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const data = await getMyRendezvous();
      setRendezvous(data);
    } catch (e) {
      setError((e as Error).message ?? LOAD_ERROR);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getMyRendezvous()
      .then((data) => {
        if (active) setRendezvous(data);
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : LOAD_ERROR);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { rendezvous, loading, refreshing, error, reload: load };
}

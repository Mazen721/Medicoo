import { useEffect } from 'react';
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type RealtimeOptions<T extends { [key: string]: unknown }> = {
  table: string;
  event?: 'INSERT' | 'UPDATE' | 'DELETE' | '*';
  filter?: string;
  enabled?: boolean;
  onChange: (payload: RealtimePostgresChangesPayload<T>) => void;
};

export function useRealtime<T extends { [key: string]: unknown }>({
  table,
  event = '*',
  filter,
  enabled = true,
  onChange
}: RealtimeOptions<T>) {
  useEffect(() => {
    if (!enabled) return undefined;

    const channel = supabase
      .channel(`${table}-${event}-${filter ?? 'all'}-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        {
          event,
          schema: 'public',
          table,
          filter
        },
        (payload) => onChange(payload as RealtimePostgresChangesPayload<T>),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [enabled, event, filter, onChange, table]);
}

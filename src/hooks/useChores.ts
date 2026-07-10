import { useEffect, useState, useCallback } from 'react';
import { supabase, IS_DEMO, getChores, toggleChore, addChore, deleteChore } from '../lib/supabase';
import type { Chore } from '../types';

function isChoreForToday(chore: Chore): boolean {
  if (!chore.days || chore.days.length === 0) return true; // null/empty = every day
  return chore.days.includes(new Date().getDay());
}

export function useChores(householdId: string) {
  const [chores, setChores] = useState<Chore[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getChores(householdId);
      setChores(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [householdId]);

  useEffect(() => {
    load();

    if (IS_DEMO || !supabase) return;

    const channel = supabase
      .channel(`chores:${householdId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chores', filter: `household_id=eq.${householdId}` },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [householdId, load]);

  const toggle = useCallback(async (id: string, isComplete: boolean) => {
    setChores(prev => prev.map(c => (c.id === id ? { ...c, is_complete: isComplete } : c)));
    try {
      await toggleChore(id, isComplete);
    } catch {
      setChores(prev => prev.map(c => (c.id === id ? { ...c, is_complete: !isComplete } : c)));
    }
  }, []);

  const add = useCallback(
    async (title: string, assignedTo?: string, days?: number[]) => {
      const newChore = await addChore(householdId, title, assignedTo, days);
      setChores(prev => [...prev, newChore]);
    },
    [householdId]
  );

  const remove = useCallback(async (id: string) => {
    setChores(prev => prev.filter(c => c.id !== id));
    try {
      await deleteChore(id);
    } catch {
      // silent
    }
  }, []);

  const todaysChores = chores.filter(isChoreForToday);

  return { chores, todaysChores, loading, error, toggle, add, remove, refresh: load };
}

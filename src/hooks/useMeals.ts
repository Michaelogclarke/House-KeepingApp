import { useEffect, useState, useCallback } from 'react';
import {
  supabase,
  IS_DEMO,
  getMeals,
  addMeal,
  toggleMealFavourite,
  markMealCooked,
  deleteMeal,
} from '../lib/supabase';
import type { Meal } from '../types';

export function useMeals(householdId: string) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMeals(householdId);
      setMeals(data);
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
      .channel(`meals:${householdId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'meals', filter: `household_id=eq.${householdId}` },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [householdId, load]);

  const toggleFavourite = useCallback(async (id: string, isFavourite: boolean) => {
    setMeals(prev => {
      const updated = prev.map(m => (m.id === id ? { ...m, is_favourite: isFavourite } : m));
      return [...updated].sort((a, b) => {
        if (a.is_favourite === b.is_favourite) return a.name.localeCompare(b.name);
        return a.is_favourite ? -1 : 1;
      });
    });
    try {
      await toggleMealFavourite(id, isFavourite);
    } catch {
      setMeals(prev => prev.map(m => (m.id === id ? { ...m, is_favourite: !isFavourite } : m)));
    }
  }, []);

  const cookTonight = useCallback(async (id: string) => {
    const now = new Date().toISOString();
    setMeals(prev => prev.map(m => (m.id === id ? { ...m, last_cooked: now } : m)));
    try {
      await markMealCooked(id);
    } catch {
      // silent
    }
  }, []);

  const add = useCallback(
    async (name: string, description?: string) => {
      const newMeal = await addMeal(householdId, name, description);
      setMeals(prev => {
        const updated = [...prev, newMeal];
        return updated.sort((a, b) => {
          if (a.is_favourite === b.is_favourite) return a.name.localeCompare(b.name);
          return a.is_favourite ? -1 : 1;
        });
      });
    },
    [householdId]
  );

  const remove = useCallback(async (id: string) => {
    setMeals(prev => prev.filter(m => m.id !== id));
    try {
      await deleteMeal(id);
    } catch {
      // silent
    }
  }, []);

  return { meals, loading, error, toggleFavourite, cookTonight, add, remove, refresh: load };
}

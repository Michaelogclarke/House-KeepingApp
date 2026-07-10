import { useEffect, useState, useCallback } from 'react';
import {
  supabase,
  IS_DEMO,
  getShoppingItems,
  toggleShoppingItem,
  addShoppingItem,
  deleteShoppingItem,
  clearPurchasedItems,
} from '../lib/supabase';
import type { ShoppingItem } from '../types';

export function useShoppingItems(householdId: string) {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getShoppingItems(householdId);
      setItems(data);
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
      .channel(`shopping:${householdId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shopping_items', filter: `household_id=eq.${householdId}` },
        () => load()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [householdId, load]);

  const toggle = useCallback(async (id: string, isPurchased: boolean) => {
    setItems(prev => prev.map(i => (i.id === id ? { ...i, is_purchased: isPurchased } : i)));
    try {
      await toggleShoppingItem(id, isPurchased);
    } catch {
      setItems(prev => prev.map(i => (i.id === id ? { ...i, is_purchased: !isPurchased } : i)));
    }
  }, []);

  const add = useCallback(
    async (name: string, quantity = 1) => {
      const newItem = await addShoppingItem(householdId, name, quantity);
      setItems(prev => [...prev, newItem]);
    },
    [householdId]
  );

  const remove = useCallback(async (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    try {
      await deleteShoppingItem(id);
    } catch {
      // silent
    }
  }, []);

  const clearPurchased = useCallback(async () => {
    setItems(prev => prev.filter(i => !i.is_purchased));
    try {
      await clearPurchasedItems(householdId);
    } catch {
      // silent
    }
  }, [householdId]);

  return { items, loading, error, toggle, add, remove, clearPurchased, refresh: load };
}

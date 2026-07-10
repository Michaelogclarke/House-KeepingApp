import { createClient } from '@supabase/supabase-js';
import type { Household, Chore, ShoppingItem, Project, Meal } from '../types';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const IS_DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

export const supabase = IS_DEMO
  ? null
  : createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- Households ---

export async function getHousehold(id: string): Promise<Household | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('households').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

// --- Chores ---

export async function getChores(householdId: string): Promise<Chore[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('chores')
    .select('*')
    .eq('household_id', householdId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function toggleChore(id: string, isComplete: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('chores').update({ is_complete: isComplete }).eq('id', id);
  if (error) throw error;
}

export async function addChore(
  householdId: string,
  title: string,
  assignedTo?: string,
  days?: number[]
): Promise<Chore> {
  if (!supabase) {
    return {
      id: Math.random().toString(36).slice(2),
      household_id: householdId,
      title,
      assigned_to: assignedTo ?? null,
      is_complete: false,
      due_date: null,
      recurrence: null,
      days: days ?? null,
      created_at: new Date().toISOString(),
    };
  }
  const { data, error } = await supabase
    .from('chores')
    .insert({
      household_id: householdId,
      title,
      assigned_to: assignedTo ?? null,
      days: days ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteChore(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('chores').delete().eq('id', id);
  if (error) throw error;
}

// --- Shopping ---

export async function getShoppingItems(householdId: string): Promise<ShoppingItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('shopping_items')
    .select('*')
    .eq('household_id', householdId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function toggleShoppingItem(id: string, isPurchased: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('shopping_items')
    .update({ is_purchased: isPurchased })
    .eq('id', id);
  if (error) throw error;
}

export async function addShoppingItem(
  householdId: string,
  name: string,
  quantity = 1
): Promise<ShoppingItem> {
  if (!supabase) {
    return {
      id: Math.random().toString(36).slice(2),
      household_id: householdId,
      name,
      quantity,
      is_purchased: false,
      added_by: null,
      created_at: new Date().toISOString(),
    };
  }
  const { data, error } = await supabase
    .from('shopping_items')
    .insert({ household_id: householdId, name, quantity })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteShoppingItem(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('shopping_items').delete().eq('id', id);
  if (error) throw error;
}

export async function clearPurchasedItems(householdId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('shopping_items')
    .delete()
    .eq('household_id', householdId)
    .eq('is_purchased', true);
  if (error) throw error;
}

// --- Projects ---

export async function getProjects(householdId: string): Promise<Project[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('household_id', householdId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addProject(householdId: string, title: string): Promise<Project> {
  if (!supabase) {
    return {
      id: Math.random().toString(36).slice(2),
      household_id: householdId,
      title,
      description: null,
      is_complete: false,
      created_at: new Date().toISOString(),
    };
  }
  const { data, error } = await supabase
    .from('projects')
    .insert({ household_id: householdId, title })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleProject(id: string, isComplete: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('projects').update({ is_complete: isComplete }).eq('id', id);
  if (error) throw error;
}

export async function deleteProject(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

// --- Meals ---

export async function getMeals(householdId: string): Promise<Meal[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('meals')
    .select('*')
    .eq('household_id', householdId)
    .order('is_favourite', { ascending: false })
    .order('name', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getMeal(id: string): Promise<Meal | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('meals').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function addMeal(householdId: string, name: string, description?: string): Promise<Meal> {
  if (!supabase) {
    return {
      id: Math.random().toString(36).slice(2),
      household_id: householdId,
      name,
      description: description ?? null,
      ingredients: null,
      steps: null,
      is_favourite: false,
      last_cooked: null,
      created_at: new Date().toISOString(),
    };
  }
  const { data, error } = await supabase
    .from('meals')
    .insert({ household_id: householdId, name, description: description ?? null })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleMealFavourite(id: string, isFavourite: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('meals').update({ is_favourite: isFavourite }).eq('id', id);
  if (error) throw error;
}

export async function markMealCooked(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('meals')
    .update({ last_cooked: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function updateMeal(
  id: string,
  fields: Partial<Pick<Meal, 'ingredients' | 'steps' | 'description' | 'name'>>
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('meals').update(fields).eq('id', id);
  if (error) throw error;
}

export async function deleteMeal(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('meals').delete().eq('id', id);
  if (error) throw error;
}

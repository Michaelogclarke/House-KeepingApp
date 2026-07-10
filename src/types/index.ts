export type PostItType = 'chore' | 'shopping' | 'project';

export interface Household {
  id: string;
  name: string;
  wifi_password: string | null;
  bin_schedule: string | null;
  weekly_reset_day: number;
  created_at: string;
}

export interface Chore {
  id: string;
  household_id: string;
  title: string;
  assigned_to: string | null;
  is_complete: boolean;
  due_date: string | null;
  recurrence: string | null;
  days: number[] | null; // 0=Sun 1=Mon 2=Tue 3=Wed 4=Thu 5=Fri 6=Sat — null means every day
  created_at: string;
}

export interface ShoppingItem {
  id: string;
  household_id: string;
  name: string;
  quantity: number;
  is_purchased: boolean;
  added_by: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  household_id: string;
  title: string;
  description: string | null;
  is_complete: boolean;
  created_at: string;
}

export interface Meal {
  id: string;
  household_id: string;
  name: string;
  description: string | null;
  ingredients: string | null;
  steps: string | null;
  is_favourite: boolean;
  last_cooked: string | null;
  created_at: string;
}

import { supabase } from "@/lib/supabase";

export interface Goal {
  id: string;
  title: string;
  details: string | null;
  subject_id: string | null;
  target_date: string | null;
  progress: number;
  created_at: string;
  updated_at: string;
}
export type GoalInput = Pick<Goal, "title" | "details" | "subject_id" | "target_date" | "progress">;

export async function listGoals(): Promise<Goal[]> {
  const { data, error } = await supabase.from("goals").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Goal[]) ?? [];
}

export async function saveGoal(input: GoalInput, id?: string): Promise<Goal> {
  const row = { ...input, updated_at: new Date().toISOString() };
  const q = id ? supabase.from("goals").update(row).eq("id", id) : supabase.from("goals").insert(row);
  const { data, error } = await q.select("*").single();
  if (error) throw error;
  return data as Goal;
}

export async function deleteGoal(id: string): Promise<void> {
  const { error } = await supabase.from("goals").delete().eq("id", id);
  if (error) throw error;
}

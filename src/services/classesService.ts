import { supabase } from "@/lib/supabase";

export type ClassKind = "hw" | "ann" | "tt";

export interface ClassRow {
  id: string;
  teacher_id: string;
  teacher_name: string;
  name: string;
  level: string | null;
  school_name: string | null;
  code: string;
  created_at: string;
}

export interface ClassItem {
  id: string;
  class_id: string;
  kind: ClassKind;
  title: string | null;
  subject: string | null;
  body: string | null;
  due_date: string | null;
  day_of_week: number | null;
  start_time: string | null;
  end_time: string | null;
  room: string | null;
  created_at: string;
}

export type ClassItemInput = Partial<Omit<ClassItem, "id" | "class_id" | "created_at">> & { kind: ClassKind };

/** Classes the user teaches (teacher) or has joined (student / parent). RLS decides which rows come back. */
export async function listClasses(): Promise<ClassRow[]> {
  const { data, error } = await supabase.from("classes").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data as ClassRow[]) ?? [];
}

export async function getClass(id: string): Promise<ClassRow | null> {
  const { data, error } = await supabase.from("classes").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as ClassRow | null) ?? null;
}

export async function createClass(name: string, level: string, school: string): Promise<ClassRow> {
  const { data, error } = await supabase.rpc("create_class", { p_name: name, p_level: level, p_school: school });
  if (error) throw error;
  return data as ClassRow;
}

export async function joinClass(code: string): Promise<string> {
  const { data, error } = await supabase.rpc("join_class", { p_code: code });
  if (error) throw error;
  return data as string;
}

export async function leaveClass(classId: string, userId: string): Promise<void> {
  const { error } = await supabase.from("class_members").delete().eq("class_id", classId).eq("user_id", userId);
  if (error) throw error;
}

export async function deleteClass(id: string): Promise<void> {
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) throw error;
}

export async function memberCount(classId: string): Promise<number> {
  const { data, error } = await supabase.rpc("class_member_count", { cid: classId });
  if (error) throw error;
  return (data as number) ?? 0;
}

export async function listItems(classId: string): Promise<ClassItem[]> {
  const { data, error } = await supabase.from("class_items").select("*").eq("class_id", classId).order("created_at", { ascending: false });
  if (error) throw error;
  return (data as ClassItem[]) ?? [];
}

export async function addItem(classId: string, input: ClassItemInput): Promise<ClassItem> {
  const { data, error } = await supabase.from("class_items").insert({ ...input, class_id: classId }).select("*").single();
  if (error) throw error;
  return data as ClassItem;
}

export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase.from("class_items").delete().eq("id", id);
  if (error) throw error;
}

/** Map a server error from join_class to a friendly message key. */
export function joinErrorKind(e: unknown): "not_found" | "other" {
  const msg = (e as { message?: string } | null)?.message ?? "";
  return msg.includes("class_not_found") ? "not_found" : "other";
}

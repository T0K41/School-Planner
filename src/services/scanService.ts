import { supabase } from "@/lib/supabase";

export interface ScanSlot { day: number; start: string; end: string; subject: string; room: string }
export type ScanErrorKind = "limit" | "unreadable" | "network";

/** Short technical code shown under the error so a failure can be traced (e.g. "404", "server", "ai_failed"). */

export class ScanError extends Error {
  kind: ScanErrorKind;
  code: string;
  constructor(kind: ScanErrorKind, code = "") { super(kind); this.kind = kind; this.code = code; }
}

/** Shrink the photo before upload: phones make 5-12 MB pictures, 1600px is plenty to read a timetable. */
async function toJpegBase64(file: File, max = 1600): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d");
  if (!ctx) throw new ScanError("unreadable");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const url = c.toDataURL("image/jpeg", 0.85);
  return url.slice(url.indexOf(",") + 1);
}

export async function scanTimetable(file: File): Promise<ScanSlot[]> {
  let image: string;
  try { image = await toJpegBase64(file); } catch { throw new ScanError("unreadable"); }
  const { data, error } = await supabase.functions.invoke("scan-timetable", { body: { image, media_type: "image/jpeg" } });
  if (error) {
    const res = (error as { context?: Response }).context;
    const status = res?.status;
    let body = "";
    try { body = ((await res?.clone().json()) as { error?: string } | undefined)?.error ?? ""; } catch { /* no JSON body */ }
    const code = [status, body].filter(Boolean).join(" ") || "no_response";
    throw new ScanError(status === 429 ? "limit" : body === "ai_failed" || body === "bad_image" ? "unreadable" : "network", code);
  }
  const slots = (data as { slots?: ScanSlot[] } | null)?.slots ?? [];
  return slots;
}

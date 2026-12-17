import { hhmm, WEEKDAYS, type Entry, type Subject } from "@/lib/planner";

type L = (en: string, ms: string) => string;

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1);
  return t + "…";
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draws the weekly timetable as a PNG. Weekends are included only if they have classes. */
export function renderTimetable(entries: Entry[], subjects: Subject[], lang: "en" | "ms", L: L, who?: string): Promise<Blob> {
  const byId = new Map(subjects.map((s) => [s.id, s]));
  const days = WEEKDAYS.filter((w) => w.n <= 5 || entries.some((e) => e.weekday === w.n));
  const rows = days.map((d) => entries.filter((e) => e.weekday === d.n).sort((a, b) => hhmm(a.start_time).localeCompare(hhmm(b.start_time))));
  const most = Math.max(1, ...rows.map((r) => r.length));

  const W = 1200, pad = 40, gap = 12, headH = 150, dayH = 56, cardH = 104, cardGap = 10, footH = 70;
  const colW = (W - pad * 2 - gap * (days.length - 1)) / days.length;
  const H = headH + dayH + most * (cardH + cardGap) + footH;
  const scale = 2;
  const cv = document.createElement("canvas");
  cv.width = W * scale; cv.height = H * scale;
  const ctx = cv.getContext("2d")!;
  ctx.scale(scale, scale);
  const font = (w: number, s: number) => `${w} ${s}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

  ctx.fillStyle = "#F4F8FD"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#8ECDF5"; ctx.fillRect(0, 0, W, 8);

  ctx.fillStyle = "#0F2A43"; ctx.font = font(800, 44); ctx.textBaseline = "alphabetic";
  ctx.fillText(L("Weekly timetable", "Jadual waktu mingguan"), pad, 78);
  ctx.fillStyle = "#5B7A96"; ctx.font = font(500, 22);
  ctx.fillText(who ? fit(ctx, who, W - pad * 2) : L("My school week", "Minggu persekolahan saya"), pad, 114);

  days.forEach((d, i) => {
    const x = pad + i * (colW + gap);
    ctx.fillStyle = "#0F2A43"; rrect(ctx, x, headH, colW, dayH - 10, 14); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = font(700, 22); ctx.textAlign = "center";
    ctx.fillText(lang === "ms" ? d.ms : d.en, x + colW / 2, headH + 30);
    ctx.textAlign = "left";
    rows[i].forEach((e, j) => {
      const y = headH + dayH + j * (cardH + cardGap);
      const s = byId.get(e.subject_id);
      const c = s?.color ?? "#3B82F6";
      ctx.fillStyle = "#fff"; rrect(ctx, x, y, colW, cardH, 14); ctx.fill();
      ctx.fillStyle = c; rrect(ctx, x, y, 8, cardH, 4); ctx.fill();
      const tx = x + 20, mw = colW - 30;
      ctx.fillStyle = "#5B7A96"; ctx.font = font(600, 16);
      ctx.fillText(`${hhmm(e.start_time)} - ${hhmm(e.end_time)}`, tx, y + 30);
      ctx.fillStyle = "#0F2A43"; ctx.font = font(700, 20);
      ctx.fillText(fit(ctx, s?.name ?? L("Class", "Kelas"), mw), tx, y + 58);
      if (e.room) { ctx.fillStyle = c; ctx.font = font(700, 15); ctx.fillText(fit(ctx, e.room.toUpperCase(), mw), tx, y + 84); }
    });
  });

  ctx.fillStyle = "#5B7A96"; ctx.font = font(600, 20); ctx.textAlign = "right";
  ctx.fillText("Rancang+  ·  rancangplus.my", W - pad, H - 26);
  ctx.textAlign = "left";

  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("render failed"))), "image/png"));
}

/** Opens the share sheet (WhatsApp etc.) when supported, otherwise downloads the PNG. */
export async function shareTimetable(blob: Blob, name: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], `${name}.png`, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: "Rancang+" }); return "shared"; }
    catch (e) { if ((e as Error).name === "AbortError") return "cancelled"; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${name}.png`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}

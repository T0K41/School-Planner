import { useRef, useState } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { useLang } from "@/hooks/useLang";
import { WEEKDAYS } from "@/lib/planner";
import { logError } from "@/lib/errors";
import { ScanError, scanTimetable, type ScanSlot } from "@/services/scanService";

/** Scan a timetable photo, let the user check the result, then hand the slots to `onSave`. */
export default function ScanTimetable({ onSave, onClose }: { onSave: (slots: ScanSlot[]) => Promise<void>; onClose: () => void }) {
  const { L, lang } = useLang();
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slots, setSlots] = useState<ScanSlot[] | null>(null);

  async function pick(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setError(null);
    try {
      const s = await scanTimetable(f);
      if (s.length === 0) setError(L("We couldn't find any lessons. Try a clearer, straighter photo of the whole timetable.", "Tiada kelas dijumpai. Cuba gambar yang lebih jelas dan lurus, nampak seluruh jadual."));
      else setSlots(s);
    } catch (e) {
      logError("timetable.scan", e);
      const k = e instanceof ScanError ? e.kind : "network";
      const code = e instanceof ScanError && e.code ? ` (${e.code})` : "";
      setError(k === "limit" ? L("You have reached today's scan limit. Try again tomorrow or add classes by hand.", "Had imbasan hari ini dah dicapai. Cuba esok atau tambah kelas secara manual.")
        : k === "unreadable" ? L("We couldn't read that photo. Try a clearer one.", "Gambar tu tak dapat dibaca. Cuba gambar yang lebih jelas.")
        : L("Something went wrong. Check your connection and try again.", "Sesuatu tidak kena. Semak sambungan internet dan cuba lagi.") + code);
    } finally { setBusy(false); if (cam.current) cam.current.value = ""; if (gal.current) gal.current.value = ""; }
  }

  const patch = (i: number, p: Partial<ScanSlot>) => setSlots((cur) => (cur ?? []).map((s, j) => (j === i ? { ...s, ...p } : s)));

  async function save() {
    const ok = (slots ?? []).filter((s) => s.subject.trim() && s.start && s.end && s.end > s.start);
    if (ok.length === 0) return setError(L("Nothing valid to save. Check the times (end must be after start).", "Tiada yang sah untuk disimpan. Semak masa (tamat mesti selepas mula)."));
    setSaving(true);
    setError(null);
    try { await onSave(ok); onClose(); }
    catch (e) { logError("timetable.scan.save", e); setError(L("We couldn't save. Please try again.", "Tidak dapat menyimpan. Sila cuba lagi.")); setSaving(false); }
  }

  if (slots === null) {
    return (
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <p className="pl-mut" style={{ margin: "0 2px 12px" }}>{L("Take a clear photo of the whole timetable. AI fills it in and you check it before saving. The photo is not stored.", "Ambil gambar jadual yang jelas, nampak keseluruhan. AI akan isikan dan anda semak dulu sebelum simpan. Gambar tidak disimpan.")}</p>
        <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void pick(e.target.files?.[0])} />
        <input ref={gal} type="file" accept="image/*" hidden onChange={(e) => void pick(e.target.files?.[0])} />
        {busy ? (
          <div className="pl-load" role="status" aria-live="polite"><i />{L("Reading your timetable…", "Membaca jadual anda…")}</div>
        ) : (
          <>
            <button type="button" className="pl-btn pl-pri pl-wide" onClick={() => cam.current?.click()}><Camera size={18} aria-hidden="true" /> {L("Take a photo", "Ambil gambar")}</button>
            <button type="button" className="pl-btn pl-gh pl-wide" style={{ marginTop: 10 }} onClick={() => gal.current?.click()}><ImagePlus size={18} aria-hidden="true" /> {L("Choose from gallery", "Pilih dari galeri")}</button>
          </>
        )}
        {error && <p role="alert" style={{ color: "#B91C1C", margin: "12px 2px 0" }}>{error}</p>}
      </form>
    );
  }

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate>
      <p className="pl-mut" style={{ margin: "0 2px 10px" }}>{L(`${slots.length} lessons found. Check each one, fix mistakes or remove extras.`, `${slots.length} kelas dijumpai. Semak setiap satu, betulkan yang salah atau buang yang lebih.`)}</p>
      {slots.map((s, i) => (
        <div key={i} className="pl-card" style={{ marginBottom: 8, padding: 10 }}>
          <div className="pl-2">
            <select aria-label={L("Day", "Hari")} value={s.day} onChange={(e) => patch(i, { day: +e.target.value })}>
              {WEEKDAYS.map((w) => <option key={w.n} value={w.n}>{lang === "ms" ? w.ms : w.en}</option>)}
            </select>
            <input aria-label={L("Subject", "Subjek")} value={s.subject} maxLength={60} onChange={(e) => patch(i, { subject: e.target.value })} />
          </div>
          <div className="pl-2" style={{ marginTop: 6 }}>
            <input type="time" aria-label={L("Starts", "Mula")} value={s.start} onChange={(e) => patch(i, { start: e.target.value })} />
            <input type="time" aria-label={L("Ends", "Tamat")} value={s.end} onChange={(e) => patch(i, { end: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <input style={{ flex: 1 }} aria-label={L("Room", "Bilik")} placeholder={L("Room (optional)", "Bilik (pilihan)")} value={s.room} maxLength={40} onChange={(e) => patch(i, { room: e.target.value })} />
            <button type="button" className="pl-btn pl-gh" aria-label={L("Remove", "Buang")} onClick={() => setSlots((cur) => (cur ?? []).filter((_, j) => j !== i))}><Trash2 size={18} aria-hidden="true" /></button>
          </div>
        </div>
      ))}
      {error && <p role="alert" style={{ color: "#B91C1C", margin: "8px 2px" }}>{error}</p>}
      <button type="button" className="pl-btn pl-pri pl-wide" style={{ marginTop: 6 }} disabled={saving || slots.length === 0} aria-busy={saving} onClick={() => void save()}>
        {saving ? <Spinner /> : null} {L("Save timetable", "Simpan jadual")}
      </button>
      <button type="button" className="pl-btn pl-gh pl-wide" style={{ marginTop: 8 }} disabled={saving} onClick={() => setSlots(null)}>{L("Scan again", "Imbas semula")}</button>
    </form>
  );
}

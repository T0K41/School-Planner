import { useState, type FormEvent } from "react";
import { CalendarDays, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Empty, Field, FormFooter, LoadGate, PageHeader, PageShell, Sheet, SubjectSelect, useAction, useOpenOnNew } from "@/components/planner/ui";
import TimetableBoard, { DailyTip, WeekChips } from "@/components/planner/TimetableBoard";
import { useLang } from "@/hooks/useLang";
import { usePlanner } from "@/hooks/usePlanner";
import { hhmm, isoWeekday, WEEKDAYS, type Entry } from "@/lib/planner";
import { renderTimetable, shareTimetable } from "@/lib/shareTimetable";

export function EntryForm({ initial, day, onClose }: { initial: Entry | null; day: number; onClose: () => void }) {
  const { L, lang } = useLang();
  const { data, add, addMany, edit, remove } = usePlanner();
  const { busy, error, run, setError } = useAction();
  const lastEnd = data.timetable_entries.filter((e) => e.weekday === day).map((e) => hhmm(e.end_time)).sort().pop();
  const [subject, setSubject] = useState(initial?.subject_id ?? "");
  const [days, setDays] = useState<number[]>([initial?.weekday ?? day]);
  const [start, setStart] = useState(hhmm(initial?.start_time) || lastEnd || "08:00");
  const [end, setEnd] = useState(hhmm(initial?.end_time) || "09:00");
  const [room, setRoom] = useState(initial?.room ?? "");
  const toggle = (n: number) => setDays((d) => (initial ? [n] : d.includes(n) ? d.filter((x) => x !== n) : [...d, n]));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!subject) return setError(L("Please choose a subject.", "Sila pilih subjek."));
    if (days.length === 0) return setError(L("Choose at least one day.", "Pilih sekurang-kurangnya satu hari."));
    if (!start || !end || end <= start) return setError(L("The end time must be after the start time.", "Masa tamat mesti selepas masa mula."));
    const base = { subject_id: subject, start_time: start, end_time: end, room: room.trim() || null };
    void run(() => (initial ? edit("timetable_entries", initial.id, { ...base, weekday: days[0] }) : days.length === 1 ? add("timetable_entries", { ...base, weekday: days[0] }) : addMany("timetable_entries", days.map((d) => ({ ...base, weekday: d })))), onClose);
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label={L("Subject", "Subjek")}><SubjectSelect value={subject} onChange={setSubject} subjects={data.subjects} required /></Field>
      <div className="pl-f">
        <span>{initial ? L("Day", "Hari") : L("Days", "Hari")}</span>
        <div className="pl-chips" role="group" aria-label={L("Days", "Hari")}>
          {WEEKDAYS.map((w) => (
            <button key={w.n} type="button" aria-pressed={days.includes(w.n)} onClick={() => toggle(w.n)}>{lang === "ms" ? w.msShort : w.enShort}</button>
          ))}
        </div>
      </div>
      <div className="pl-2">
        <Field label={L("Starts", "Mula")}><input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label={L("Ends", "Tamat")}><input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
      </div>
      <Field label={L("Room (optional)", "Bilik (pilihan)")}><input value={room} maxLength={40} onChange={(e) => setRoom(e.target.value)} placeholder={L("e.g. 3A or Lab 1", "cth. 3A atau Makmal 1")} /></Field>
      <FormFooter busy={busy} error={error} onDelete={initial ? () => void run(() => remove("timetable_entries", initial.id), onClose) : undefined} />
    </form>
  );
}

export default function TimetablePage() {
  const { L, lang } = useLang();
  const { data } = usePlanner();
  const [sharing, setSharing] = useState(false);
  const today = isoWeekday(new Date());
  const [day, setDay] = useState(today);
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  useOpenOnNew(() => setEditing("new"));
  async function share() {
    setSharing(true);
    try {
      const blob = await renderTimetable(data.timetable_entries, data.subjects, lang, L);
      await shareTimetable(blob, "rancangplus-timetable");
    } finally { setSharing(false); }
  }
  const hasRows = data.timetable_entries.some((e) => e.weekday === day);

  return (
    <PageShell>
      <PageHeader
        title={L("Timetable", "Jadual Waktu")}
        sub={L("Your weekly classes", "Kelas mingguan anda")}
        onAdd={() => setEditing("new")}
        addLabel={L("Add class", "Tambah kelas")}
        extra={<>
          <button type="button" className="pl-pill" onClick={() => setDay(today)}><CalendarDays size={18} aria-hidden="true" />{L("Today", "Hari Ini")}</button>
          {data.timetable_entries.length > 0 && <button type="button" className="pl-pill pl-ico" disabled={sharing} onClick={() => void share()} aria-label={L("Share timetable as image", "Kongsi jadual sebagai gambar")} title={L("Share", "Kongsi")}><Share2 size={18} aria-hidden="true" /></button>}
        </>}
      />
      <LoadGate>
        <WeekChips day={day} onPick={setDay} has={(n) => data.timetable_entries.some((e) => e.weekday === n)} />

        {data.subjects.length === 0 ? (
          <Empty icon={CalendarDays} title={L("Add your subjects first", "Tambah subjek anda dahulu")} text={L("A class needs a subject. It only takes a moment.", "Setiap kelas perlukan subjek. Ia hanya ambil seketika.")}>
            <Link to="/subjects" className="pl-btn pl-pri">{L("Go to Subjects", "Ke Subjek")}</Link>
          </Empty>
        ) : !hasRows ? (
          <Empty icon={CalendarDays} title={L("No classes on this day", "Tiada kelas pada hari ini")}>
            <button type="button" className="pl-btn pl-pri" onClick={() => setEditing("new")}>{L("Add a class", "Tambah kelas")}</button>
          </Empty>
        ) : (
          <TimetableBoard entries={data.timetable_entries} subjects={data.subjects} day={day} onPick={setEditing} />
        )}
        <DailyTip />
      </LoadGate>
      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing && editing !== "new" ? L("Edit class", "Ubah kelas") : L("New class", "Kelas baharu")}>
        {editing !== null && <EntryForm initial={editing === "new" ? null : editing} day={day} onClose={() => setEditing(null)} />}
      </Sheet>
    </PageShell>
  );
}

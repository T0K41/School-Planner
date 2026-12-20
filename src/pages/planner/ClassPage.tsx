import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ClipboardList, Info, Megaphone, CalendarDays, ScanLine, Trash2 } from "lucide-react";
import ScanTimetable from "@/components/planner/ScanTimetable";
import type { ScanSlot } from "@/services/scanService";
import { Empty, Field, FormFooter, PageHeader, PageShell, Sheet, useAction } from "@/components/planner/ui";
import { useAuth } from "@/hooks/useAuth";
import { useLang } from "@/hooks/useLang";
import { addItem, deleteClass, deleteItem, getClass, leaveClass, listItems, memberCount, type ClassItem, type ClassKind, type ClassRow } from "@/services/classesService";
import { WEEKDAYS, fmtDate, hhmm } from "@/lib/planner";
import { logError } from "@/lib/errors";

const SUBJECTS = ["Bahasa Melayu", "English", "Matematik", "Sains", "Sejarah", "Geografi", "Pendidikan Islam", "Pendidikan Moral", "Pendidikan Jasmani", "Pendidikan Seni", "Muzik", "RBT", "Bahasa Arab", "Bahasa Cina", "Bahasa Tamil"];

/** Ticks on a teacher's homework stay on this device only; the teacher never sees them. */
function useDone(userId: string | undefined) {
  const key = `rp.class.done.${userId ?? ""}`;
  const [done, setDone] = useState<Record<string, boolean>>(() => {
    try { return JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, boolean>; } catch { return {}; }
  });
  const toggle = (id: string) => setDone((cur) => {
    const next = { ...cur, [id]: !cur[id] };
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage unavailable: in-memory only */ }
    return next;
  });
  return { done, toggle };
}

function PostForm({ classId, kind, onSaved, onClose }: { classId: string; kind: ClassKind; onSaved: (i: ClassItem) => void; onClose: () => void }) {
  const { L } = useLang();
  const { busy, error, run, setError } = useAction();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [due, setDue] = useState("");
  const [day, setDay] = useState(1);
  const [start, setStart] = useState("08:00");
  const [end, setEnd] = useState("");
  const [room, setRoom] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    if (kind !== "tt" && !title.trim()) return setError(L("Write a title first.", "Tulis tajuk dahulu."));
    if (kind === "tt" && !subject.trim()) return setError(L("Choose or type a subject.", "Pilih atau taip subjek."));
    const input = kind === "hw"
      ? { kind, title: title.trim(), subject: subject.trim() || null, body: body.trim() || null, due_date: due || null }
      : kind === "ann"
        ? { kind, title: title.trim(), body: body.trim() || null }
        : { kind, subject: subject.trim(), day_of_week: day, start_time: start, end_time: end || null, room: room.trim() || null };
    void run(async () => onSaved(await addItem(classId, input)), onClose);
  }

  return (
    <form onSubmit={submit} noValidate>
      {kind !== "tt" && <Field label={L("Title", "Tajuk")}><input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "hw" ? L("e.g. Exercise page 42–43", "cth. Latihan muka surat 42–43") : L("e.g. Sports Day", "cth. Hari Sukan")} /></Field>}
      {kind !== "ann" && (
        <Field label={L("Subject", "Subjek")}>
          <input list="rp-subjects" value={subject} maxLength={60} onChange={(e) => setSubject(e.target.value)} placeholder={L("Choose or type", "Pilih atau taip")} />
          <datalist id="rp-subjects">{SUBJECTS.map((s) => <option key={s} value={s} />)}</datalist>
        </Field>
      )}
      {kind === "hw" && <Field label={L("Due date (optional)", "Tarikh hantar (pilihan)")}><input type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>}
      {kind === "tt" && (
        <>
          <Field label={L("Day", "Hari")}>
            <select value={day} onChange={(e) => setDay(Number(e.target.value))}>
              {WEEKDAYS.filter((d) => d.n <= 6).map((d) => <option key={d.n} value={d.n}>{L(d.en, d.ms)}</option>)}
            </select>
          </Field>
          <div className="pl-two">
            <Field label={L("Start", "Mula")}><input type="time" value={start} onChange={(e) => setStart(e.target.value)} required /></Field>
            <Field label={L("End (optional)", "Tamat (pilihan)")}><input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
          </div>
          <Field label={L("Room (optional)", "Bilik (pilihan)")}><input value={room} maxLength={60} onChange={(e) => setRoom(e.target.value)} /></Field>
        </>
      )}
      {kind !== "tt" && (
        <Field label={kind === "hw" ? L("Notes (optional)", "Nota (pilihan)") : L("Message (optional)", "Mesej (pilihan)")}>
          <textarea rows={kind === "ann" ? 5 : 3} maxLength={1000} value={body} onChange={(e) => setBody(e.target.value)} />
        </Field>
      )}
      <FormFooter busy={busy} error={error} saveLabel={L("Send to class", "Hantar ke kelas")} />
    </form>
  );
}

function ItemRow({ item, teacher, done, onToggle, onDelete }: { item: ClassItem; teacher: boolean; done: boolean; onToggle: () => void; onDelete: () => void }) {
  const { L, lang } = useLang();
  const [confirm, setConfirm] = useState(false);
  const meta = item.kind === "hw"
    ? [item.subject, item.due_date ? L(`Due ${fmtDate(item.due_date, lang)}`, `Hantar ${fmtDate(item.due_date, lang)}`) : ""].filter(Boolean).join(" · ")
    : fmtDate(item.created_at.slice(0, 10), lang);
  return (
    <div className={`pl-row nt cls-it${done ? " cls-done" : ""}`}>
      {item.kind === "hw" && !teacher && (
        <button type="button" className={`cls-chk${done ? " on" : ""}`} role="checkbox" aria-checked={done} aria-label={L("Mark as done", "Tandakan siap")} onClick={onToggle}>{done ? "✓" : ""}</button>
      )}
      <span className="pl-tx">
        <b>{item.title}</b>
        {meta && <small>{meta}</small>}
        {item.body && <small className="cls-body">{item.body}</small>}
      </span>
      {teacher && (confirm ? (
        <span className="cls-cf"><button type="button" className="pl-btn pl-dng" onClick={onDelete}>{L("Delete", "Padam")}</button><button type="button" className="pl-btn pl-gh" onClick={() => setConfirm(false)}>{L("Cancel", "Batal")}</button></span>
      ) : (
        <button type="button" className="cls-x" aria-label={L("Delete", "Padam")} onClick={() => setConfirm(true)}><Trash2 size={18} aria-hidden="true" /></button>
      ))}
    </div>
  );
}

function Timetable({ items, teacher, onDelete }: { items: ClassItem[]; teacher: boolean; onDelete: (id: string) => void }) {
  const { L } = useLang();
  const [confirm, setConfirm] = useState<string | null>(null);
  const days = WEEKDAYS.filter((d) => items.some((i) => i.day_of_week === d.n));
  return (
    <>
      {days.map((d) => (
        <section key={d.n} className="pl-card cls-day">
          <h3>{L(d.en, d.ms)}</h3>
          {items.filter((i) => i.day_of_week === d.n).sort((a, b) => (a.start_time ?? "").localeCompare(b.start_time ?? "")).map((i) => (
            <div key={i.id} className="cls-slot">
              <span className="cls-time">{hhmm(i.start_time)}{i.end_time ? `–${hhmm(i.end_time)}` : ""}</span>
              <span className="pl-tx"><b>{i.subject}</b>{i.room && <small>{i.room}</small>}</span>
              {teacher && (confirm === i.id ? (
                <span className="cls-cf"><button type="button" className="pl-btn pl-dng" onClick={() => onDelete(i.id)}>{L("Delete", "Padam")}</button><button type="button" className="pl-btn pl-gh" onClick={() => setConfirm(null)}>{L("Cancel", "Batal")}</button></span>
              ) : (
                <button type="button" className="cls-x" aria-label={L("Delete", "Padam")} onClick={() => setConfirm(i.id)}><Trash2 size={18} aria-hidden="true" /></button>
              ))}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}

function InfoSheet({ cls, teacher, count, onClose, onGone }: { cls: ClassRow; teacher: boolean; count: number | null; onClose: () => void; onGone: () => void }) {
  const { L } = useLang();
  const { user } = useAuth();
  const { busy, error, run } = useAction();
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(cls.code); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked: the code is on screen */ }
  }
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {teacher ? (
        <>
          <p className="pl-mut" style={{ margin: "0 2px" }}>{L("Share this code with students and parents.", "Kongsi kod ini dengan murid dan ibu bapa.")}</p>
          <div className="cls-code" aria-label={L("Class code", "Kod kelas")}>{cls.code}</div>
          <button type="button" className="pl-btn pl-pri" style={{ width: "100%" }} onClick={() => void copy()}>{copied ? L("Copied ✓", "Disalin ✓") : L("Copy code", "Salin kod")}</button>
          <p className="pl-mut" style={{ margin: "12px 2px 0" }}>{count === null ? "" : L(`${count} joined. You can only see the number, not who.`, `${count} telah sertai. Anda hanya nampak bilangan, bukan siapa.`)}</p>
        </>
      ) : (
        <p className="pl-mut" style={{ margin: "0 2px" }}>{L(`Teacher: ${cls.teacher_name || "—"}. Your teacher cannot see your planner or whether you finished homework.`, `Guru: ${cls.teacher_name || "—"}. Cikgu tidak dapat melihat perancang anda atau sama ada anda sudah siap kerja rumah.`)}</p>
      )}
      <div className="pl-ft">
        {error && <p className="pl-err" role="alert">{error}</p>}
        {confirm ? (
          <div className="pl-cf">
            <span>{teacher ? L("Delete this class and everything in it?", "Padam kelas ini dan semua kandungannya?") : L("Leave this class?", "Keluar dari kelas ini?")}</span>
            <button type="button" className="pl-btn pl-dng" disabled={busy} onClick={() => void run(async () => { if (teacher) await deleteClass(cls.id); else await leaveClass(cls.id, user!.id); }, onGone)}>{teacher ? L("Yes, delete", "Ya, padam") : L("Yes, leave", "Ya, keluar")}</button>
            <button type="button" className="pl-btn pl-gh" onClick={() => setConfirm(false)}>{L("Cancel", "Batal")}</button>
          </div>
        ) : (
          <button type="button" className="pl-btn pl-gh" style={{ color: "#B91C1C" }} onClick={() => setConfirm(true)}>{teacher ? <><Trash2 size={18} aria-hidden="true" /> {L("Delete class", "Padam kelas")}</> : L("Leave class", "Keluar kelas")}</button>
        )}
        <button type="button" className="pl-btn pl-gh" onClick={onClose}>{L("Close", "Tutup")}</button>
      </div>
    </form>
  );
}

export default function ClassPage() {
  const { id } = useParams();
  const { L, level } = useLang();
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const teacher = profile?.role === "teacher";
  const { done, toggle } = useDone(user?.id);
  const [cls, setCls] = useState<ClassRow | null | undefined>(undefined);
  const [items, setItems] = useState<ClassItem[] | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<ClassKind>("hw");
  const [posting, setPosting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [info, setInfo] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    setFailed(false);
    Promise.all([getClass(id), listItems(id)])
      .then(([c, i]) => { setCls(c); setItems(i); })
      .catch((e) => { logError("class.load", e); setFailed(true); });
    if (teacher) memberCount(id).then(setCount).catch(() => setCount(null));
  }, [id, teacher]);
  useEffect(load, [load]);

  const byKind = useMemo(() => (k: ClassKind) => (items ?? []).filter((i) => i.kind === k), [items]);
  const home = teacher ? "/dashboard/teacher" : "/classes";
  if (cls === null) return <Navigate to={home} replace />;

  const tabs: Array<{ k: ClassKind; en: string; ms: string; icon: typeof ClipboardList }> = [
    { k: "hw", en: "Homework", ms: "Tugasan", icon: ClipboardList },
    { k: "tt", en: "Timetable", ms: "Jadual", icon: CalendarDays },
    { k: "ann", en: "Notices", ms: "Pengumuman", icon: Megaphone },
  ];
  const list = byKind(tab);
  const sendLabel = tab === "hw" ? L("Post homework", "Hantar tugasan") : tab === "tt" ? L("Add timetable slot", "Tambah slot jadual") : L("Post notice", "Hantar pengumuman");
  const drop = (rid: string) => void deleteItem(rid).then(() => setItems((cur) => (cur ?? []).filter((x) => x.id !== rid))).catch((e) => logError("class.item.delete", e));

  return (
    <PageShell>
      <PageHeader
        title={cls?.name ?? L("Class", "Kelas")}
        sub={cls ? [cls.level ? level(cls.level) : "", cls.school_name].filter(Boolean).join(" · ") : undefined}
        back={home}
        onAdd={teacher && cls ? () => setPosting(true) : undefined}
        addLabel={sendLabel}
        extra={cls ? <>{teacher && tab === "tt" && <button type="button" className="pl-add pl-ico2" onClick={() => setScanning(true)} aria-label={L("Scan timetable", "Imbas jadual")}><ScanLine size={22} aria-hidden="true" /></button>}<button type="button" className="pl-add pl-ico2" onClick={() => setInfo(true)} aria-label={teacher ? L("Class code", "Kod kelas") : L("Class info", "Maklumat kelas")}><Info size={22} aria-hidden="true" /></button></> : undefined}
      />
      <div className="cls-tabs" role="tablist">
        {tabs.map(({ k, en, ms }) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : undefined} onClick={() => setTab(k)}>{L(en, ms)}</button>
        ))}
      </div>
      {cls === undefined && !failed ? (
        <div className="pl-load" role="status" aria-live="polite"><i />{L("Loading…", "Memuatkan…")}</div>
      ) : failed ? (
        <div className="pl-empty"><b>{L("Couldn't load this class", "Tidak dapat memuatkan kelas ini")}</b><div className="ea"><button type="button" className="pl-btn pl-pri" onClick={load}>{L("Try again", "Cuba lagi")}</button></div></div>
      ) : list.length === 0 ? (
        <Empty
          icon={tabs.find((t) => t.k === tab)!.icon}
          title={tab === "hw" ? L("No homework yet", "Belum ada tugasan") : tab === "tt" ? L("No timetable yet", "Belum ada jadual") : L("No notices yet", "Belum ada pengumuman")}
          text={teacher ? L("Tap + to add one. Everyone in the class sees it straight away.", "Ketik + untuk tambah. Semua dalam kelas nampak serta-merta.") : L("Your teacher has not posted anything here.", "Cikgu belum hantar apa-apa di sini.")}
        />
      ) : tab === "tt" ? (
        <Timetable items={list} teacher={teacher} onDelete={drop} />
      ) : (
        list.map((i) => <ItemRow key={i.id} item={i} teacher={teacher} done={!!done[i.id]} onToggle={() => toggle(i.id)} onDelete={() => drop(i.id)} />)
      )}
      {cls && (
        <>
          <Sheet open={posting} onClose={() => setPosting(false)} title={sendLabel}>
            {posting && <PostForm classId={cls.id} kind={tab} onSaved={(i) => setItems((cur) => [i, ...(cur ?? [])])} onClose={() => setPosting(false)} />}
          </Sheet>
          <Sheet open={scanning} onClose={() => setScanning(false)} title={L("Scan timetable", "Imbas jadual")}>
            {scanning && <ScanTimetable onClose={() => setScanning(false)} onSave={async (slots: ScanSlot[]) => {
              const made: ClassItem[] = [];
              for (const x of slots) made.push(await addItem(cls.id, { kind: "tt", day_of_week: x.day, start_time: x.start, end_time: x.end, subject: x.subject, room: x.room.trim() || null }));
              setItems((cur) => [...made, ...(cur ?? [])]);
            }} />}
          </Sheet>
          <Sheet open={info} onClose={() => setInfo(false)} title={teacher ? L("Class code", "Kod kelas") : cls.name}>
            {info && <InfoSheet cls={cls} teacher={teacher} count={count} onClose={() => setInfo(false)} onGone={() => navigate(home, { replace: true })} />}
          </Sheet>
        </>
      )}
    </PageShell>
  );
}

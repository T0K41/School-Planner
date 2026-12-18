import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Target } from "lucide-react";
import { Empty, Field, FormFooter, PageHeader, PageShell, Sheet, SubjectChip, SubjectSelect, subjectMap, useAction, useOpenOnNew } from "@/components/planner/ui";
import { useLang } from "@/hooks/useLang";
import { usePlanner } from "@/hooks/usePlanner";
import { deleteGoal, listGoals, saveGoal, type Goal } from "@/services/goalsService";
import { daysUntil, fmtDate } from "@/lib/planner";
import { logError } from "@/lib/errors";

function GoalForm({ initial, onSaved, onDeleted, onClose }: { initial: Goal | null; onSaved: (g: Goal) => void; onDeleted: (id: string) => void; onClose: () => void }) {
  const { L } = useLang();
  const { data } = usePlanner();
  const { busy, error, run, setError } = useAction();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [details, setDetails] = useState(initial?.details ?? "");
  const [subject, setSubject] = useState(initial?.subject_id ?? "");
  const [date, setDate] = useState(initial?.target_date ?? "");
  const [progress, setProgress] = useState(initial?.progress ?? 0);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError(L("Write your goal first.", "Tulis sasaran anda dahulu."));
    void run(async () => onSaved(await saveGoal({ title: title.trim(), details: details.trim() || null, subject_id: subject || null, target_date: date || null, progress }, initial?.id)), onClose);
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label={L("My goal", "Sasaran saya")}><input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder={L("e.g. Get an A in Mathematics", "cth. Dapat A dalam Matematik")} /></Field>
      <Field label={L("How will I get there? (optional)", "Bagaimana saya capainya? (pilihan)")}><textarea rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={L("e.g. Do 5 practice questions every day", "cth. Buat 5 soalan latihan setiap hari")} /></Field>
      <Field label={L("Subject (optional)", "Subjek (pilihan)")}><SubjectSelect value={subject} onChange={setSubject} subjects={data.subjects} /></Field>
      <Field label={L("Target date (optional)", "Tarikh sasaran (pilihan)")}><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Field label={`${L("Progress", "Kemajuan")}: ${progress}%`}><input type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(Number(e.target.value))} aria-valuetext={`${progress}%`} /></Field>
      <FormFooter busy={busy} error={error} onDelete={initial ? () => void run(async () => { await deleteGoal(initial.id); onDeleted(initial.id); }, onClose) : undefined} />
    </form>
  );
}

export default function GoalsPage() {
  const { L, lang } = useLang();
  const { data } = usePlanner();
  const [items, setItems] = useState<Goal[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<Goal | "new" | null>(null);
  useOpenOnNew(() => setEditing("new"));
  const subj = useMemo(() => subjectMap(data.subjects), [data.subjects]);

  const load = useCallback(() => {
    setFailed(false);
    listGoals().then(setItems).catch((e) => { logError("goals.list", e); setFailed(true); });
  }, []);
  useEffect(load, [load]);

  const upsert = (g: Goal) => setItems((cur) => [g, ...(cur ?? []).filter((x) => x.id !== g.id)]);
  const drop = (id: string) => setItems((cur) => (cur ?? []).filter((x) => x.id !== id));
  const active = (items ?? []).filter((g) => g.progress < 100).sort((a, b) => (a.target_date ?? "9999").localeCompare(b.target_date ?? "9999"));
  const achieved = (items ?? []).filter((g) => g.progress >= 100);

  function Row({ g }: { g: Goal }) {
    const left = g.target_date ? daysUntil(g.target_date) : null;
    const when = g.target_date
      ? g.progress >= 100 ? fmtDate(g.target_date, lang) : left! < 0 ? L("Past target date", "Lepas tarikh sasaran") : left === 0 ? L("Target is today", "Sasaran hari ini") : L(`${left} days left`, `${left} hari lagi`)
      : "";
    return (
      <button type="button" className="pl-row nt" onClick={() => setEditing(g)}>
        <span className="pl-ic" aria-hidden="true"><Target size={22} /></span>
        <span className="pl-tx">
          <b>{g.title}</b>
          <small>{[when, g.target_date && g.progress < 100 ? fmtDate(g.target_date, lang) : ""].filter(Boolean).join(" · ") || L("No target date", "Tiada tarikh sasaran")}</small>
          {g.subject_id && <small><SubjectChip subject={subj.get(g.subject_id)} /></small>}
          <span className="pl-gp" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={g.progress} aria-label={L("Progress", "Kemajuan")}><i style={{ width: `${g.progress}%` }} /></span>
          <small>{g.progress >= 100 ? L("Achieved 🎉", "Tercapai 🎉") : `${g.progress}%`}</small>
        </span>
      </button>
    );
  }

  return (
    <PageShell>
      <PageHeader title={L("Goals", "Sasaran")} sub={L("What do you want to achieve?", "Apa yang anda mahu capai?")} onAdd={() => setEditing("new")} addLabel={L("New goal", "Sasaran baharu")} />
      {items === null && !failed ? (
        <div className="pl-load" role="status" aria-live="polite"><i />{L("Loading…", "Memuatkan…")}</div>
      ) : failed ? (
        <div className="pl-empty"><b>{L("Couldn't load your goals", "Tidak dapat memuatkan sasaran")}</b><div className="ea"><button type="button" className="pl-btn pl-pri" onClick={load}>{L("Try again", "Cuba lagi")}</button></div></div>
      ) : items!.length === 0 ? (
        <Empty icon={Target} title={L("Set your first goal", "Tetapkan sasaran pertama")} text={L("A clear goal keeps you going. For example: an A in Mathematics, or finishing all homework on time.", "Sasaran yang jelas beri semangat. Contohnya: A dalam Matematik, atau siap semua kerja sekolah tepat pada masanya.")}>
          <button type="button" className="pl-btn pl-pri" onClick={() => setEditing("new")}>{L("Add a goal", "Tambah sasaran")}</button>
        </Empty>
      ) : (
        <>
          {active.map((g) => <Row key={g.id} g={g} />)}
          {achieved.length > 0 && <h2 className="pl-h2">{L("Achieved", "Tercapai")}</h2>}
          {achieved.map((g) => <Row key={g.id} g={g} />)}
        </>
      )}
      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing && editing !== "new" ? L("Edit goal", "Ubah sasaran") : L("New goal", "Sasaran baharu")}>
        {editing !== null && <GoalForm initial={editing === "new" ? null : editing} onSaved={upsert} onDeleted={drop} onClose={() => setEditing(null)} />}
      </Sheet>
    </PageShell>
  );
}

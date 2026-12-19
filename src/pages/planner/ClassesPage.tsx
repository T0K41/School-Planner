import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { School } from "lucide-react";
import { Empty, Field, FormFooter, PageHeader, PageShell, Sheet, useAction } from "@/components/planner/ui";
import { useAuth } from "@/hooks/useAuth";
import { useLang } from "@/hooks/useLang";
import { createClass, joinClass, joinErrorKind, listClasses, type ClassRow } from "@/services/classesService";
import { PRIMARY_LEVELS, SECONDARY_LEVELS } from "@/types/database";
import { logError } from "@/lib/errors";

const LEVELS = [...PRIMARY_LEVELS, ...SECONDARY_LEVELS];

function CreateForm({ defaultSchool, onDone, onClose }: { defaultSchool: string; onDone: (c: ClassRow) => void; onClose: () => void }) {
  const { L, level } = useLang();
  const { busy, error, run, setError } = useAction();
  const [name, setName] = useState("");
  const [lvl, setLvl] = useState("");
  const [school, setSchool] = useState(defaultSchool);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError(L("Enter the class name.", "Masukkan nama kelas."));
    void run(async () => onDone(await createClass(name.trim(), lvl, school.trim())), onClose);
  }
  return (
    <form onSubmit={submit} noValidate>
      <Field label={L("Class name", "Nama kelas")}><input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder={L("e.g. 5 Bestari", "cth. 5 Bestari")} /></Field>
      <Field label={L("Year / Form (optional)", "Tahun / Tingkatan (pilihan)")}>
        <select value={lvl} onChange={(e) => setLvl(e.target.value)}>
          <option value="">{L("— Not set —", "— Tidak ditetapkan —")}</option>
          {LEVELS.map((l) => <option key={l} value={l}>{level(l)}</option>)}
        </select>
      </Field>
      <Field label={L("School", "Sekolah")}><input value={school} maxLength={150} onChange={(e) => setSchool(e.target.value)} /></Field>
      <FormFooter busy={busy} error={error} saveLabel={L("Create class", "Cipta kelas")} />
    </form>
  );
}

function JoinForm({ onDone }: { onDone: (id: string) => void }) {
  const { L } = useLang();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (code.replace(/[^A-Za-z0-9]/g, "").length < 8) return setError(L("Enter the 8-character code from your teacher.", "Masukkan kod 8 aksara daripada cikgu."));
    setBusy(true);
    setError(null);
    try {
      onDone(await joinClass(code));
    } catch (err) {
      logError("classes.join", err);
      setError(joinErrorKind(err) === "not_found" ? L("Code not found. Check with your teacher.", "Kod tidak dijumpai. Semak dengan cikgu.") : L("Something went wrong. Please try again.", "Sesuatu tidak kena. Sila cuba lagi."));
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate>
      <p className="pl-mut" style={{ margin: "0 2px 6px" }}>{L("Ask your teacher for the class code. Your teacher cannot see your planner.", "Minta kod kelas daripada cikgu. Cikgu tidak dapat melihat perancang anda.")}</p>
      <Field label={L("Class code", "Kod kelas")}><input value={code} maxLength={9} autoCapitalize="characters" autoComplete="off" onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX" style={{ letterSpacing: 2, textTransform: "uppercase" }} /></Field>
      <FormFooter busy={busy} error={error} saveLabel={L("Join class", "Sertai kelas")} />
    </form>
  );
}

/** Teacher home (their classes) and the "My classes" list for students and parents. */
export default function ClassesPage() {
  const { L, level } = useLang();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const teacher = profile?.role === "teacher";
  const [items, setItems] = useState<ClassRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    listClasses().then(setItems).catch((e) => { logError("classes.list", e); setFailed(true); });
  }, []);
  useEffect(load, [load]);

  const addLabel = teacher ? L("Create class", "Cipta kelas") : L("Join class", "Sertai kelas");

  return (
    <PageShell>
      <PageHeader
        title={teacher ? L("My classes", "Kelas saya") : L("Classes", "Kelas")}
        sub={teacher ? L("Share homework, timetable and notices.", "Kongsi kerja rumah, jadual dan pengumuman.") : L("Updates from your teachers.", "Maklumat daripada cikgu.")}
        back={teacher ? null : undefined}
        onAdd={() => setOpen(true)}
        addLabel={addLabel}
      />
      {items === null && !failed ? (
        <div className="pl-load" role="status" aria-live="polite"><i />{L("Loading…", "Memuatkan…")}</div>
      ) : failed ? (
        <div className="pl-empty"><b>{L("Couldn't load your classes", "Tidak dapat memuatkan kelas")}</b><div className="ea"><button type="button" className="pl-btn pl-pri" onClick={load}>{L("Try again", "Cuba lagi")}</button></div></div>
      ) : items!.length === 0 ? (
        <Empty
          icon={School}
          title={teacher ? L("Create your first class", "Cipta kelas pertama anda") : L("Join your class", "Sertai kelas anda")}
          text={teacher
            ? L("You will get a code to share with students and parents. They only read what you post. You cannot see their planners.", "Anda akan dapat kod untuk dikongsi dengan murid dan ibu bapa. Mereka hanya membaca apa yang anda hantar. Anda tidak dapat melihat perancang mereka.")
            : L("Enter the code from your teacher to get the class timetable, homework and notices.", "Masukkan kod daripada cikgu untuk dapat jadual kelas, kerja rumah dan pengumuman.")}
        >
          <button type="button" className="pl-btn pl-pri" onClick={() => setOpen(true)}>{addLabel}</button>
        </Empty>
      ) : (
        items!.map((c) => (
          <button key={c.id} type="button" className="pl-row nt" onClick={() => navigate(`/class/${c.id}`)}>
            <span className="pl-ic" aria-hidden="true"><School size={22} /></span>
            <span className="pl-tx">
              <b>{c.name}</b>
              <small>{[c.level ? level(c.level) : "", c.school_name ?? ""].filter(Boolean).join(" · ") || "—"}</small>
              {teacher ? <small>{L("Class code", "Kod kelas")}: <b className="pl-code-s">{c.code}</b></small> : c.teacher_name ? <small>{L("Teacher", "Guru")}: {c.teacher_name}</small> : null}
            </span>
          </button>
        ))
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={addLabel}>
        {open && (teacher
          ? <CreateForm defaultSchool={profile?.school_name ?? ""} onDone={(c) => { setItems((cur) => [c, ...(cur ?? [])]); navigate(`/class/${c.id}`); }} onClose={() => setOpen(false)} />
          : <JoinForm onDone={(id) => navigate(`/class/${id}`)} />)}
      </Sheet>
    </PageShell>
  );
}

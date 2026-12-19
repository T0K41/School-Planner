import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookHeart, CalendarDays, ChevronRight, CircleUser, Languages, Library, LogOut, Pencil, School, Trash2, ShieldCheck, StickyNote, Target, type LucideIcon } from "lucide-react";
import { PageHeader, PageShell, Sheet } from "@/components/planner/ui";
import DonateCard from "@/components/planner/DonateCard";
import ParentLinkCard from "@/components/planner/ParentLinkCard";
import { LangToggle } from "@/components/ui/LangToggle";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { useAuth } from "@/hooks/useAuth";
import { isStudentRole } from "@/lib/roles";
import { useLang } from "@/hooks/useLang";
import { deleteMyAccount, signOut } from "@/services/authService";
import { logError, toFriendlyMessage } from "@/lib/errors";

function LinkRow({ to, icon: Icon, label, sub }: { to: string; icon: LucideIcon; label: string; sub?: string }) {
  return (
    <Link to={to} className="pl-row">
      <span className="pl-ic" style={{ background: "var(--as)", color: "var(--a)" }}><Icon size={22} aria-hidden="true" /></span>
      <span className="pl-tx"><b>{label}</b>{sub && <small>{sub}</small>}</span>
      <ChevronRight size={18} aria-hidden="true" className="pl-cv" />
    </Link>
  );
}

export default function SettingsPage() {
  const { L } = useLang();
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [delOpen, setDelOpen] = useState(false);
  const [delText, setDelText] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);
  const phrase = L("DELETE", "PADAM");
  const student = isStudentRole(profile?.role);

  async function handleSignOut() {
    setError(null);
    setBusy(true);
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch (e) {
      logError("auth.signOut", e);
      setError(toFriendlyMessage(e, L("We couldn't sign you out. Please try again.", "Kami tidak dapat melog keluar anda. Sila cuba lagi.")));
      setBusy(false);
    }
  }

  async function handleDelete() {
    setDelError(null);
    setDelBusy(true);
    try {
      await deleteMyAccount(profile?.avatar_path);
      navigate("/", { replace: true });
    } catch (e) {
      logError("auth.deleteAccount", e);
      setDelError(toFriendlyMessage(e, L("We couldn't delete your account. Please try again.", "Kami tidak dapat memadam akaun anda. Sila cuba lagi.")));
      setDelBusy(false);
    }
  }

  return (
    <PageShell>
      <PageHeader title={L("Settings", "Tetapan")} sub={user?.email ?? undefined} />

      <h2 className="pl-h2">{L("Language", "Bahasa")}</h2>
      <div className="pl-row" style={{ cursor: "default" }}>
        <span className="pl-ic" style={{ background: "var(--as)", color: "var(--a)" }}><Languages size={22} aria-hidden="true" /></span>
        <span className="pl-tx"><b>{L("App language", "Bahasa aplikasi")}</b><small>{L("English or Bahasa Melayu", "Bahasa Inggeris atau Bahasa Melayu")}</small></span>
        <LangToggle />
      </div>

      <h2 className="pl-h2">{L("Account", "Akaun")}</h2>
      <LinkRow to="/profile" icon={CircleUser} label={L("My profile", "Profil saya")} />
      <LinkRow to="/profile/edit" icon={Pencil} label={L("Edit profile", "Ubah profil")} />

      {student && (
        <>
          <h2 className="pl-h2">{L("Share with a parent", "Kongsi dengan ibu bapa")}</h2>
          <ParentLinkCard />
        </>
      )}

      <h2 className="pl-h2">{L("Shortcuts", "Pintasan")}</h2>
      {profile?.role !== "teacher" && <LinkRow to="/classes" icon={School} label={L("My classes", "Kelas saya")} />}
      {student && <LinkRow to="/subjects" icon={Library} label={L("Subjects", "Subjek")} />}
      {student && <LinkRow to="/goals" icon={Target} label={L("Goals", "Sasaran")} />}
      {profile?.role === "secondary_student" && <LinkRow to="/journal" icon={BookHeart} label={L("Journal", "Jurnal")} />}
      {student && <LinkRow to="/notes" icon={StickyNote} label={L("Notes", "Nota")} />}
      <LinkRow to="/calendar" icon={CalendarDays} label={L("Calendar", "Kalendar")} />

      <h2 className="pl-h2">{L("About", "Tentang")}</h2>
      <div className="pl-card" style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <ShieldCheck size={22} aria-hidden="true" style={{ color: "var(--a)", flex: "none", marginTop: 2 }} />
        <p className="pl-mut" style={{ margin: 0 }}>
          {profile?.role === "teacher" ? L("Rancang+ v1.0. Students and parents only read what you post to your classes. You cannot see their planners.", "Rancang+ v1.0. Murid dan ibu bapa hanya membaca apa yang anda hantar ke kelas. Anda tidak dapat melihat perancang mereka.") : L("Rancang+ v1.0. Your planner is private to your account. A parent can only view it if you link them yourself.", "Rancang+ v1.0. Perancang anda adalah peribadi kepada akaun anda. Ibu bapa hanya boleh melihatnya jika anda memautkan mereka sendiri.")}
        </p>
      </div>

      {profile?.role !== "primary_student" && (
        <>
          <h2 className="pl-h2">{L("Support", "Sokongan")}</h2>
          <DonateCard />
        </>
      )}

      <p className="pl-mut" style={{ margin: "10px 4px 0" }}><Link to="/privacy" style={{ color: "var(--a)", fontWeight: 600 }}>{L("Privacy Policy", "Dasar Privasi")}</Link> · <Link to="/terms" style={{ color: "var(--a)", fontWeight: 600 }}>{L("Terms of Service", "Syarat Perkhidmatan")}</Link></p>

      {error && <div style={{ marginTop: 14 }}><Alert>{error}</Alert></div>}
      <button type="button" className="pl-btn pl-gh pl-wide" style={{ marginTop: 16 }} onClick={handleSignOut} disabled={busy} aria-busy={busy}>
        {busy ? <Spinner /> : <LogOut size={18} aria-hidden="true" />} {L("Sign out", "Log keluar")}
      </button>
      <button type="button" className="pl-row pl-danger" style={{ marginTop: 10 }} onClick={() => { setDelText(""); setDelError(null); setDelOpen(true); }}>
        <span className="pl-ic" style={{ background: "rgba(220,38,38,.12)", color: "#DC2626" }}><Trash2 size={22} aria-hidden="true" /></span>
        <span className="pl-tx"><b>{L("Delete account", "Padam akaun")}</b><small>{L("Permanently remove your account and data", "Padam akaun dan data anda secara kekal")}</small></span>
      </button>

      <Sheet open={delOpen} onClose={() => !delBusy && setDelOpen(false)} title={L("Delete account?", "Padam akaun?")}>
        <p className="pl-mut" style={{ margin: "0 0 10px" }}>
          {profile?.role === "teacher"
            ? L("This permanently deletes your profile and all your classes, with everything you posted to them. Students will lose access. It cannot be undone.", "Ini akan memadam profil dan semua kelas anda, termasuk segala yang anda hantar. Murid akan hilang akses. Ia tidak boleh dibatalkan.")
            : L("This permanently deletes your profile, timetable, homework, exams, notes and any parent links. It cannot be undone.", "Ini akan memadam profil, jadual waktu, kerja sekolah, peperiksaan, nota dan semua pautan ibu bapa anda secara kekal. Ia tidak boleh dibatalkan.")}
        </p>
        <label className="pl-f">
          <span>{L("Type", "Taip")} <b>{phrase}</b> {L("to confirm", "untuk mengesahkan")}</span>
          <input value={delText} onChange={(e) => setDelText(e.target.value)} autoComplete="off" autoCapitalize="characters" />
        </label>
        {delError && <div style={{ marginTop: 10 }}><Alert>{delError}</Alert></div>}
        <button type="button" className="pl-btn pl-wide pl-del" style={{ marginTop: 14 }} disabled={delBusy || delText.trim().toUpperCase() !== phrase} aria-busy={delBusy} onClick={handleDelete}>
          {delBusy ? <Spinner /> : <Trash2 size={18} aria-hidden="true" />} {L("Delete my account", "Padam akaun saya")}
        </button>
      </Sheet>
    </PageShell>
  );
}

import { Navigate, Route, Routes } from "react-router-dom";
import AuthLayout from "@/layouts/AuthLayout";
import OnboardingLayout from "@/layouts/OnboardingLayout";
import EditProfileLayout from "@/layouts/EditProfileLayout";
import AppLayout from "@/layouts/AppLayout";
import WelcomePage from "@/pages/WelcomePage";
import RoleSelectionPage from "@/pages/RoleSelectionPage";
import ProfileSetupPage from "@/pages/ProfileSetupPage";
import AuthCallbackPage from "@/pages/AuthCallbackPage";
import ProfilePage from "@/pages/ProfilePage";
import PrimaryDashboard from "@/pages/dashboards/PrimaryDashboard";
import SecondaryDashboard from "@/pages/dashboards/SecondaryDashboard";
import ParentDashboard from "@/pages/dashboards/ParentDashboard";
import SubjectsPage from "@/pages/planner/SubjectsPage";
import TimetablePage from "@/pages/planner/TimetablePage";
import TasksPage from "@/pages/planner/TasksPage";
import ExamsPage from "@/pages/planner/ExamsPage";
import NotesPage from "@/pages/planner/NotesPage";
import JournalPage from "@/pages/planner/JournalPage";
import GoalsPage from "@/pages/planner/GoalsPage";
import ClassesPage from "@/pages/planner/ClassesPage";
import ClassPage from "@/pages/planner/ClassPage";
import CalendarPage from "@/pages/planner/CalendarPage";
import AlertsPage from "@/pages/planner/AlertsPage";
import ChildrenPage from "@/pages/planner/ChildrenPage";
import ChildPage from "@/pages/planner/ChildPage";
import LinkedChildPage from "@/pages/planner/LinkedChildPage";
import LegalPage from "@/pages/LegalPage";
import SettingsPage from "@/pages/planner/SettingsPage";
import { PublicOnly, RequireAuth, RequireCompleteProfile, RequireIncompleteProfile, RoleGate } from "@/routes/guards";

export function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicOnly />}>
        <Route element={<AuthLayout />}>
          <Route path="/" element={<WelcomePage />} />
        </Route>
      </Route>
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/privacy" element={<LegalPage kind="privacy" />} />
      <Route path="/terms" element={<LegalPage kind="terms" />} />

      {/* Signed in */}
      <Route element={<RequireAuth />}>
        <Route element={<RequireIncompleteProfile />}>
          <Route path="/onboarding" element={<OnboardingLayout />}>
            <Route index element={<Navigate to="role" replace />} />
            <Route path="role" element={<RoleSelectionPage />} />
            <Route path="profile" element={<ProfileSetupPage />} />
          </Route>
        </Route>

        <Route element={<RequireCompleteProfile />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard/primary" element={<RoleGate role="primary_student"><PrimaryDashboard /></RoleGate>} />
            <Route path="/dashboard/secondary" element={<RoleGate role="secondary_student"><SecondaryDashboard /></RoleGate>} />
            <Route path="/dashboard/parent" element={<RoleGate role="parent"><ParentDashboard /></RoleGate>} />
            <Route path="/dashboard/teacher" element={<RoleGate role="teacher"><ClassesPage /></RoleGate>} />
            <Route path="/classes" element={<ClassesPage />} />
            <Route path="/class/:id" element={<ClassPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/timetable" element={<RoleGate role="student"><TimetablePage /></RoleGate>} />
            <Route path="/subjects" element={<RoleGate role="student"><SubjectsPage /></RoleGate>} />
            <Route path="/tasks" element={<RoleGate role="student"><TasksPage /></RoleGate>} />
            <Route path="/exams" element={<RoleGate role="student"><ExamsPage /></RoleGate>} />
            <Route path="/notes" element={<RoleGate role="student"><NotesPage /></RoleGate>} />
            <Route path="/goals" element={<RoleGate role="student"><GoalsPage /></RoleGate>} />
            <Route path="/journal" element={<RoleGate role="secondary_student"><JournalPage /></RoleGate>} />
            <Route path="/children" element={<RoleGate role="parent"><ChildrenPage /></RoleGate>} />
            <Route path="/children/:id" element={<RoleGate role="parent"><ChildPage /></RoleGate>} />
            <Route path="/children/linked/:id" element={<RoleGate role="parent"><LinkedChildPage /></RoleGate>} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route element={<EditProfileLayout />}>
            <Route path="/profile/edit" element={<ProfileSetupPage mode="edit" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

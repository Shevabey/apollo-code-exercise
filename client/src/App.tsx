import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { ProtectedRoute } from "@/components/protected-route";

import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import DemoPage from "@/pages/demo";
import LoginPage from "@/pages/auth/login";
import CallbackPage from "@/pages/auth/callback";
import StudentDashboard from "@/pages/student/dashboard";
import StudentClassroomPage from "@/pages/student/classroom";
import StudentSectionPage from "@/pages/student/section";
import StudentPlayPage from "@/pages/student/play";
import StudentProgressPage from "@/pages/student/progress";
import EducatorDashboard from "@/pages/educator/dashboard";
import EducatorSectionPreviewPage from "@/pages/educator/sections";
import EducatorClassroomListPage from "@/pages/educator/classroom-list";
import EducatorClassroomNewPage from "@/pages/educator/classroom-new";
import EducatorClassroomDetailPage from "@/pages/educator/classroom-detail";
import EducatorModuleNewPage from "@/pages/educator/module-new";
import EducatorModuleDetailPage from "@/pages/educator/module-detail";
import EducatorStudioPage from "@/pages/educator/studio";
import EducatorStudioEditorPage from "@/pages/educator/studio-editor";
import EducatorMazeEditorPage from "@/pages/educator/maze-editor";
import EducatorPixelEditorPage from "@/pages/educator/pixel-editor";
import EducatorMazePlayPage from "@/pages/educator/maze-play";
import EducatorPixelPlayPage from "@/pages/educator/pixel-play";
import EducatorSectionDetailPage from "@/pages/educator/section-detail";
import EducatorPreviewPage from "@/pages/educator/preview";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminStudentsPage from "@/pages/admin/students";
import AdminStudentDetailPage from "@/pages/admin/student-detail";
import AdminStudentNewPage from "@/pages/admin/student-new";
import AdminEducatorsPage from "@/pages/admin/educators";
import AdminEducatorDetailPage from "@/pages/admin/educator-detail";
import AdminSettingsPage from "@/pages/admin/settings";
import AdminClassroomsPage from "@/pages/admin/classrooms";
import AdminClassroomDetailPage from "@/pages/admin/classroom-detail";
import AdminReportsPage from "@/pages/admin/reports";

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={LandingPage} />
      <Route path="/demo" component={DemoPage} />

      {/* Auth */}
      <Route path="/auth/login" component={LoginPage} />
      <Route path="/callback" component={CallbackPage} />

      {/* Student (protected — JWT) */}
      <Route path="/student/dashboard">{() => <ProtectedRoute guard="student"><StudentDashboard /></ProtectedRoute>}</Route>
      <Route path="/student/classroom/:id">{() => <ProtectedRoute guard="student"><StudentClassroomPage /></ProtectedRoute>}</Route>
      <Route path="/student/section/:id">{() => <ProtectedRoute guard="student"><StudentSectionPage /></ProtectedRoute>}</Route>
      <Route path="/student/play/:id">{() => <ProtectedRoute guard="student"><StudentPlayPage /></ProtectedRoute>}</Route>
      <Route path="/student/progress">{() => <ProtectedRoute guard="student"><StudentProgressPage /></ProtectedRoute>}</Route>

      {/* Educator (protected — SSO) */}
      <Route path="/educator/dashboard">{() => <ProtectedRoute guard="sso"><EducatorDashboard /></ProtectedRoute>}</Route>
      <Route path="/educator/sections/:id">{() => <ProtectedRoute guard="sso"><EducatorSectionPreviewPage /></ProtectedRoute>}</Route>
      <Route path="/educator/section/:id">{() => <ProtectedRoute guard="sso"><EducatorSectionDetailPage /></ProtectedRoute>}</Route>
      <Route path="/educator/classroom">{() => <ProtectedRoute guard="sso"><EducatorClassroomListPage /></ProtectedRoute>}</Route>
      <Route path="/educator/classroom/new">{() => <ProtectedRoute guard="sso"><EducatorClassroomNewPage /></ProtectedRoute>}</Route>
      <Route path="/educator/classroom/:id">{() => <ProtectedRoute guard="sso"><EducatorClassroomDetailPage /></ProtectedRoute>}</Route>
      <Route path="/educator/module-new">{() => <ProtectedRoute guard="sso"><EducatorModuleNewPage /></ProtectedRoute>}</Route>
      <Route path="/educator/module/new">{() => <ProtectedRoute guard="sso"><EducatorModuleNewPage /></ProtectedRoute>}</Route>
      <Route path="/educator/module/:id">{() => <ProtectedRoute guard="sso"><EducatorModuleDetailPage /></ProtectedRoute>}</Route>
      <Route path="/educator/studio">{() => <ProtectedRoute guard="sso"><EducatorStudioPage /></ProtectedRoute>}</Route>
      <Route path="/educator/studio/:id">{() => <ProtectedRoute guard="sso"><EducatorStudioEditorPage /></ProtectedRoute>}</Route>
      <Route path="/educator/maze/editor/:levelId">{() => <ProtectedRoute guard="sso"><EducatorMazeEditorPage /></ProtectedRoute>}</Route>
      <Route path="/educator/pixel/editor/:levelId">{() => <ProtectedRoute guard="sso"><EducatorPixelEditorPage /></ProtectedRoute>}</Route>
      <Route path="/educator/maze/play/:id">{() => <ProtectedRoute guard="sso"><EducatorMazePlayPage /></ProtectedRoute>}</Route>
      <Route path="/educator/pixel/play/:levelNumber">{() => <ProtectedRoute guard="sso"><EducatorPixelPlayPage /></ProtectedRoute>}</Route>
      <Route path="/educator/preview/:id">{() => <ProtectedRoute guard="sso"><EducatorPreviewPage /></ProtectedRoute>}</Route>

      {/* Admin (protected — SSO) */}
      <Route path="/admin/dashboard">{() => <ProtectedRoute guard="sso"><AdminDashboard /></ProtectedRoute>}</Route>
      <Route path="/admin/students">{() => <ProtectedRoute guard="sso"><AdminStudentsPage /></ProtectedRoute>}</Route>
      <Route path="/admin/students/new">{() => <ProtectedRoute guard="sso"><AdminStudentNewPage /></ProtectedRoute>}</Route>
      <Route path="/admin/students/:id">{() => <ProtectedRoute guard="sso"><AdminStudentDetailPage /></ProtectedRoute>}</Route>
      <Route path="/admin/educators">{() => <ProtectedRoute guard="sso"><AdminEducatorsPage /></ProtectedRoute>}</Route>
      <Route path="/admin/educators/:id">{() => <ProtectedRoute guard="sso"><AdminEducatorDetailPage /></ProtectedRoute>}</Route>
      <Route path="/admin/classrooms">{() => <ProtectedRoute guard="sso"><AdminClassroomsPage /></ProtectedRoute>}</Route>
      <Route path="/admin/classrooms/:id">{() => <ProtectedRoute guard="sso"><AdminClassroomDetailPage /></ProtectedRoute>}</Route>
      <Route path="/admin/reports">{() => <ProtectedRoute guard="sso"><AdminReportsPage /></ProtectedRoute>}</Route>
      <Route path="/admin/settings">{() => <ProtectedRoute guard="sso"><AdminSettingsPage /></ProtectedRoute>}</Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

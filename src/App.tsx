import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Landing from "./pages/Landing";
import StudentLogin from "./pages/StudentLogin";
import StudentSignup from "./pages/StudentSignup";
import AdminLogin from "./pages/AdminLogin";
import StudentDashboard from "./pages/StudentDashboard";
import StudentProfile from "./pages/StudentProfile";
import StudentResults from "./pages/StudentResults";
import AdminDashboard from "./pages/AdminDashboard";
import AdminStudents from "./pages/AdminStudents";
import AdminUploadResults from "./pages/AdminUploadResults";
import AdminStudentCourses from "./pages/AdminStudentCourses";
import AdminCourses from "./pages/AdminCourses";
import StudentCourseRegistration from "./pages/StudentCourseRegistration";
import AdminNotifications from "./pages/AdminNotifications";
import AdminTimetables from "./pages/AdminTimetables";
import StudentNotifications from "./pages/StudentNotifications";
import StudentTimetables from "./pages/StudentTimetables";
import AdminResults from "./pages/AdminResults";
import { initializeStorage } from "./lib/storage";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    initializeStorage();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/student-login" element={<StudentLogin />} />
            <Route path="/student-signup" element={<StudentSignup />} />
            <Route path="/student-dashboard" element={<StudentDashboard />} />
            <Route path="/student-course-registration" element={<StudentCourseRegistration />} />
            <Route path="/student-profile" element={<StudentProfile />} />
            <Route path="/student-results" element={<StudentResults />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin-courses" element={<AdminCourses />} />
            <Route path="/admin-students" element={<AdminStudents />} />
            <Route path="/admin-student-courses" element={<AdminStudentCourses />} />
            <Route path="/admin-upload-results" element={<AdminUploadResults />} />
            <Route path="/admin-notifications" element={<AdminNotifications />} />
            <Route path="/admin-timetables" element={<AdminTimetables />} />
            <Route path="/admin-results" element={<AdminResults />} />
            <Route path="/student-notifications" element={<StudentNotifications />} />
            <Route path="/student-timetables" element={<StudentTimetables />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

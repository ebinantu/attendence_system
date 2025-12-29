// src/App.js
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import StudentLayout from "./components/StudentLayout";
import TeacherLayout from "./components/TeacherLayout";

import Dashboard from "./pages/Dashboard";
import AddStudent from "./pages/AddStudent";
import StudentList from "./pages/StudentList";
import StudentProfile from "./pages/StudentProfile";
import EditStudent from "./pages/EditStudent";
import AttendanceHistory from "./pages/AttendanceHistory";
import AdminCalendar from "./pages/AdminCalendar";
import AdminLogin from "./pages/AdminLogin";
import ManageRequests from "./pages/ManageRequests";
import AttendanceSettings from "./pages/AttendanceSettings";

// Student Module
import StudentLogin from "./pages/student/StudentLogin";
import QuickAttendance from "./pages/student/QuickAttendance";
import StudentDashboard from "./pages/student/StudentDashboard";
import AttendanceCalendar from "./pages/student/AttendanceCalendar";
import SpecialEntryForm from "./pages/student/SpecialEntryForm";
import MySpecialEntries from "./pages/student/MySpecialEntries";

// Teacher Module
import TeacherLogin from "./pages/teacher/TeacherLogin";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import TeacherTodaysAttendance from "./pages/teacher/TeacherTodaysAttendance";
import TeacherStudents from "./pages/teacher/TeacherStudents";
import TeacherStudentDetail from "./pages/teacher/TeacherStudentDetail";
import TeacherAttendanceReport from "./pages/teacher/TeacherAttendanceReport";
import TeacherManageRequests from "./pages/teacher/TeacherManageRequests";
import TeacherMarkAttendance from "./pages/teacher/TeacherMarkAttendance";
import TeacherList from "./pages/admin/TeacherList";
import AddTeacher from "./pages/admin/AddTeacher";
import EditTeacher from "./pages/admin/EditTeacher";
import TeacherDetails from "./pages/admin/TeacherDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Login (No Layout) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin Routes with Admin Layout */}
        <Route path="/" element={<Layout><Dashboard /></Layout>} />
        <Route path="/add-student" element={<Layout><AddStudent /></Layout>} />
        <Route path="/students" element={<Layout><StudentList /></Layout>} />
        <Route path="/student/:id" element={<Layout><StudentProfile /></Layout>} />
        <Route path="/edit-student/:id" element={<Layout><EditStudent /></Layout>} />
        <Route path="/attendance-history" element={<Layout><AttendanceHistory /></Layout>} />
        <Route path="/admin-calendar" element={<Layout><AdminCalendar /></Layout>} />
        <Route path="/manage-requests" element={<Layout><ManageRequests /></Layout>} />
        <Route path="/attendance-settings" element={<Layout><AttendanceSettings /></Layout>} />

        {/* Teacher Management (Admin) */}
        <Route path="/teachers" element={<Layout><TeacherList /></Layout>} />
        <Route path="/add-teacher" element={<Layout><AddTeacher /></Layout>} />
        <Route path="/edit-teacher/:id" element={<Layout><EditTeacher /></Layout>} />
        <Route path="/teacher/:id" element={<Layout><TeacherDetails /></Layout>} />

        {/* Student Routes with Student Layout */}
        <Route path="/student/login" element={<StudentLayout><StudentLogin /></StudentLayout>} />
        <Route path="/student/quick-attendance" element={<StudentLayout><QuickAttendance /></StudentLayout>} />
        <Route path="/student/dashboard" element={<StudentLayout><StudentDashboard /></StudentLayout>} />
        <Route path="/student/calendar" element={<StudentLayout><AttendanceCalendar /></StudentLayout>} />
        <Route path="/student/special-entry-form" element={<StudentLayout><SpecialEntryForm /></StudentLayout>} />
        <Route path="/student/special-entries" element={<StudentLayout><MySpecialEntries /></StudentLayout>} />

        {/* Teacher Routes with Teacher Layout */}
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/teacher/dashboard" element={<TeacherLayout><TeacherDashboard /></TeacherLayout>} />
        <Route path="/teacher/todays-attendance" element={<TeacherLayout><TeacherTodaysAttendance /></TeacherLayout>} />
        <Route path="/teacher/students" element={<TeacherLayout><TeacherStudents /></TeacherLayout>} />
        <Route path="/teacher/student/:id" element={<TeacherLayout><TeacherStudentDetail /></TeacherLayout>} />
        <Route path="/teacher/attendance-report" element={<TeacherLayout><TeacherAttendanceReport /></TeacherLayout>} />
        <Route path="/teacher/manage-requests" element={<TeacherLayout><TeacherManageRequests /></TeacherLayout>} />
        <Route path="/teacher/mark-attendance" element={<TeacherLayout><TeacherMarkAttendance /></TeacherLayout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

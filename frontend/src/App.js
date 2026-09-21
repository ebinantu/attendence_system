// src/App.js
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import StudentLayout from "./components/StudentLayout";
import TeacherLayout from "./components/TeacherLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import ProtectedStudentRoute from "./components/ProtectedStudentRoute";
import ProtectedTeacherRoute from "./components/ProtectedTeacherRoute";
import Home from "./pages/Home";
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
//import QuickAttendance from "./pages/student/QuickAttendance";
import StudentDashboard from "./pages/student/StudentDashboard";
import AttendanceCalendar from "./pages/student/AttendanceCalendar";
import SpecialEntryForm from "./pages/student/SpecialEntryForm";
import MySpecialEntries from "./pages/student/MySpecialEntries";
import ChangePassword from "./pages/student/ChangePassword";
// Teacher Module
import TeacherLogin from "./pages/teacher/TeacherLogin";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import QuickAttendance from "./pages/teacher/QuickAttendance";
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
        
        <Route path="/" element={<Home />} />

        {/* Admin Login (No Layout) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin Routes with Admin Layout - Protected */}
        <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/add-student" element={<ProtectedRoute><Layout><AddStudent /></Layout></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><Layout><StudentList /></Layout></ProtectedRoute>} />
        <Route path="/student/:id" element={<ProtectedRoute><Layout><StudentProfile /></Layout></ProtectedRoute>} />
        <Route path="/edit-student/:id" element={<ProtectedRoute><Layout><EditStudent /></Layout></ProtectedRoute>} />
        <Route path="/attendance-history" element={<ProtectedRoute><Layout><AttendanceHistory /></Layout></ProtectedRoute>} />
        <Route path="/admin-calendar" element={<ProtectedRoute><Layout><AdminCalendar /></Layout></ProtectedRoute>} />
        <Route path="/manage-requests" element={<ProtectedRoute><Layout><ManageRequests /></Layout></ProtectedRoute>} />
        <Route path="/attendance-settings" element={<ProtectedRoute><Layout><AttendanceSettings /></Layout></ProtectedRoute>} />

        {/* Teacher Management (Admin) - Protected */}
        <Route path="/teachers" element={<ProtectedRoute><Layout><TeacherList /></Layout></ProtectedRoute>} />
        <Route path="/add-teacher" element={<ProtectedRoute><Layout><AddTeacher /></Layout></ProtectedRoute>} />
        <Route path="/edit-teacher/:id" element={<ProtectedRoute><Layout><EditTeacher /></Layout></ProtectedRoute>} />
        <Route path="/teacher/:id" element={<ProtectedRoute><Layout><TeacherDetails /></Layout></ProtectedRoute>} />

        {/* Student Login and Quick Attendance - Not Protected */}
        <Route path="/student/login" element={<StudentLogin />} />
        {/* <Route path="/student/quick-attendance" element={<StudentLayout><QuickAttendance /></StudentLayout>} /> */}

        {/* Student Routes - Protected */}
        <Route path="/student/dashboard" element={<ProtectedStudentRoute><StudentLayout><StudentDashboard /></StudentLayout></ProtectedStudentRoute>} />
        <Route path="/student/calendar" element={<ProtectedStudentRoute><StudentLayout><AttendanceCalendar /></StudentLayout></ProtectedStudentRoute>} />
        <Route path="/student/special-entry-form" element={<ProtectedStudentRoute><StudentLayout><SpecialEntryForm /></StudentLayout></ProtectedStudentRoute>} />
        <Route path="/student/special-entries" element={<ProtectedStudentRoute><StudentLayout><MySpecialEntries /></StudentLayout></ProtectedStudentRoute>} />
        <Route path="/student/change-password" element={<ProtectedStudentRoute><StudentLayout><ChangePassword /></StudentLayout></ProtectedStudentRoute>} />
        {/* Teacher Login - Not Protected */}
        <Route path="/teacher/login" element={<TeacherLogin />} />

        {/* Teacher Routes - Protected */}
        <Route path="/teacher/dashboard" element={<ProtectedTeacherRoute><TeacherLayout><TeacherDashboard /></TeacherLayout></ProtectedTeacherRoute>} />
        <Route path="/teacher/quick-attendance" element={<ProtectedTeacherRoute><TeacherLayout><QuickAttendance /></TeacherLayout></ProtectedTeacherRoute>} />  
        <Route path="/teacher/todays-attendance" element={<ProtectedTeacherRoute><TeacherLayout><TeacherTodaysAttendance /></TeacherLayout></ProtectedTeacherRoute>} />
        <Route path="/teacher/students" element={<ProtectedTeacherRoute><TeacherLayout><TeacherStudents /></TeacherLayout></ProtectedTeacherRoute>} />
        <Route path="/teacher/student/:id" element={<ProtectedTeacherRoute><TeacherLayout><TeacherStudentDetail /></TeacherLayout></ProtectedTeacherRoute>} />
        <Route path="/teacher/attendance-report" element={<ProtectedTeacherRoute><TeacherLayout><TeacherAttendanceReport /></TeacherLayout></ProtectedTeacherRoute>} />
        <Route path="/teacher/manage-requests" element={<ProtectedTeacherRoute><TeacherLayout><TeacherManageRequests /></TeacherLayout></ProtectedTeacherRoute>} />
        <Route path="/teacher/mark-attendance" element={<ProtectedTeacherRoute><TeacherLayout><TeacherMarkAttendance /></TeacherLayout></ProtectedTeacherRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

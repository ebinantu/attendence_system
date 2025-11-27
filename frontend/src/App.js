// src/App.js
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import AddStudent from "./pages/AddStudent";
import StudentList from "./pages/StudentList";
import StudentProfile from "./pages/StudentProfile";
import EditStudent from "./pages/EditStudent";
import MarkAttendance from "./pages/MarkAttendance";
import AttendanceHistory from "./pages/AttendanceHistory";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/add-student" element={<AddStudent />} />
          <Route path="/students" element={<StudentList />} />
          <Route path="/students/:id" element={<StudentProfile />} />
          <Route path="/students/:id/edit" element={<EditStudent />} />
          <Route path="/mark-attendance" element={<MarkAttendance />} />
          <Route path="/attendance-history" element={<AttendanceHistory />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;

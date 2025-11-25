import { BrowserRouter, Routes, Route } from "react-router-dom";
import AddStudent from "./pages/AddStudent";
import StudentList from "./pages/StudentList";
import MarkAttendance from "./pages/MarkAttendance";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/add-student" element={<AddStudent />} />
        <Route path="/students" element={<StudentList />} />
        <Route path="/mark-attendance" element={<MarkAttendance />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

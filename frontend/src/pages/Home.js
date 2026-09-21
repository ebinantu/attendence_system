// src/pages/Home.js
import { useNavigate } from "react-router-dom";
import { FaUserShield, FaChalkboardTeacher, FaUserGraduate } from "react-icons/fa";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Left Side: Branding and Context */}
      <div className="brand-section">
        <div className="brand-content">
          
          <h1 className="title">
            Attendance <br />
            <span>Management System</span>
          </h1>
          <p className="subtitle">
            Secure facial biometric attendance tracking for UC College. 
            Smart, automated, and accurate.
          </p>
        </div>
      </div>

      {/* Right Side: Navigation Cards */}
      <div className="action-section">
        <div className="glass-card">
          <h2>Select Your Portal</h2>
          <p>Please choose your role to sign in</p>
          
          <div className="button-container">
            <button className="role-btn admin" onClick={() => navigate("/admin/login")}>
              <FaUserShield className="icon"/>
              <span>Admin Portal</span>
            </button>

            <button className="role-btn teacher" onClick={() => navigate("/teacher/login")}>
              <FaChalkboardTeacher className="icon"/>
              <span>Teacher Portal</span>
            </button>

            <button className="role-btn student" onClick={() => navigate("/student/login")}>
              <FaUserGraduate className="icon"/>
              <span>Student Portal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
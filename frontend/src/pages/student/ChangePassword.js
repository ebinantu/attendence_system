import React, { useState } from "react";
import axios from "axios";
import { FaLock, FaUserCircle, FaShieldAlt } from "react-icons/fa";
import "./changepass.css";

export default function ChangePassword() {
    const [rollNumber, setRollNumber] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: "", text: "" });

        if (newPassword !== confirmPassword) {
            setMessage({ type: "error", text: "Passwords do not match" });
            return;
        }

        setLoading(true);
        try {
            await axios.post("http://127.0.0.1:8000/api/student/change-password/", {
                roll_number: rollNumber,
                new_password: newPassword
            });
            setMessage({ type: "success", text: "Password updated successfully!" });
            setRollNumber("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            setMessage({ type: "error", text: "Error updating password. Please try again." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-content-theme">
            <div className="password-page-wrapper">
                <div className="password-glass-card">
                    <div className="password-header">
                        <div className="icon-badge">
                            <FaShieldAlt />
                        </div>
                        <h2>Security Settings</h2>
                        <p>Update your account password regularly to stay secure</p>
                    </div>

                    {message.text && (
                        <div className={`status-alert ${message.type}`}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="password-form">
                        <div className="form-input-group">
                            <label>Roll Number</label>
                            <div className="input-with-icon">
                                <FaUserCircle className="inner-icon" />
                                <input
                                    type="text"
                                    placeholder="Enter your Roll Number"
                                    value={rollNumber}
                                    onChange={(e) => setRollNumber(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-input-group">
                            <label>New Password</label>
                            <div className="input-with-icon">
                                <FaLock className="inner-icon" />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-input-group">
                            <label>Confirm New Password</label>
                            <div className="input-with-icon">
                                <FaLock className="inner-icon" />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn-update-pass" disabled={loading}>
                            {loading ? "Processing..." : "Update Password"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
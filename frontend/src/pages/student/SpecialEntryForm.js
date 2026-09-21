import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaPaperPlane, FaCloudUploadAlt } from "react-icons/fa";
import "./style.css";

export default function SpecialEntryForm() {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        category: "LATE",
        reason: "",
        attachment: null
    });

    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // ✅ Submit Function (API Integrated)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const token = localStorage.getItem("studentToken");

        if (!token) {
            navigate("/student/login");
            return;
        }

        try {
            const submitData = new FormData();

            submitData.append("student_id", token);
            submitData.append("date", formData.date);
            submitData.append("category", formData.category);
            submitData.append("reason", formData.reason);

            if (formData.attachment) {
                submitData.append("attachment", formData.attachment);
            }

            await axios.post(
                "http://127.0.0.1:8000/api/student/special-entry/",
                submitData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            alert("Request submitted successfully!");
            navigate("/student/special-entries");

        } catch (error) {
            console.error("Submission failed", error);
            alert("Failed to submit request");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-content-theme">
            <div className="form-page-wrapper">
                
                {/* Header */}
                <header className="form-header">
                    <button className="btn-back" onClick={() => navigate("/student/dashboard")}>
                        <FaArrowLeft /> Back
                    </button>
                    <h1>Submit Request</h1>
                    <p>Request for late arrival, absence, or technical issues</p>
                </header>

                {/* Form Card */}
                <div className="form-glass-card">
                    <form onSubmit={handleSubmit} className="modern-form">

                        {/* Date + Category */}
                        <div className="form-row">
                            <div className="form-group">
                                <label>Date of Incident *</label>
                                <input 
                                    type="date" 
                                    value={formData.date}
                                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                                    required 
                                />
                            </div>

                            <div className="form-group">
                                <label>Category *</label>
                                <select 
                                    value={formData.category}
                                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                                >
                                    <option value="LATE">Late Arrival</option>
                                    <option value="ABSENT">Absence</option>
                                    <option value="TECHNICAL">Technical Issue</option>
                                    <option value="MEDICAL">Medical</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                        </div>

                        {/* Reason */}
                        <div className="form-group">
                            <label>Reason / Explanation *</label>
                            <textarea 
                                placeholder="Please provide a detailed explanation..."
                                value={formData.reason}
                                onChange={(e) => setFormData({...formData, reason: e.target.value})}
                                required
                            />
                        </div>

                        {/* File Upload */}
                        <div className="form-group">
                            <label>Attachment (Optional)</label>
                            <div className="file-upload-zone">
                                <FaCloudUploadAlt className="upload-icon" />
                                <p className="file-display-text">
                                    {formData.attachment ? formData.attachment.name : "Click to upload evidence"}
                                </p>

                                <input 
                                    type="file" 
                                    className="hidden-file-input"
                                    onChange={(e) => setFormData({...formData, attachment: e.target.files[0]})}
                                />

                                <span className="file-hint">
                                    JPG, PNG or PDF (Max 5MB)
                                </span>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button type="submit" className="btn-submit" disabled={loading}>
                            {loading ? "Submitting..." : (
                                <>
                                    <FaPaperPlane /> Submit Request
                                </>
                            )}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
}
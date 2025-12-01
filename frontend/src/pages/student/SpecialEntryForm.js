import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function SpecialEntryForm() {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        category: "LATE",
        reason: "",
        attachment: null
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFormData(prev => ({ ...prev, attachment: e.target.files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess(false);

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
                submitData
            );

            setSuccess(true);
            setFormData({
                date: new Date().toISOString().split('T')[0],
                category: "LATE",
                reason: "",
                attachment: null
            });

            // Reset file input
            document.getElementById("attachment-input").value = "";

            setTimeout(() => {
                navigate("/student/special-entries");
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to submit request");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <div style={{ marginBottom: "30px" }}>
                <button
                    onClick={() => navigate("/student/dashboard")}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        marginBottom: "20px"
                    }}
                >
                    ← Back to Dashboard
                </button>

                <h2>Submit Excuse / Special Entry Request</h2>
                <p style={{ color: "#666" }}>
                    Submit a request for late arrival, absence, or technical issues
                </p>
            </div>

            {success && (
                <div style={{
                    padding: "15px",
                    marginBottom: "20px",
                    backgroundColor: "#e8f5e9",
                    color: "#4CAF50",
                    borderRadius: "6px",
                    border: "2px solid #4CAF50"
                }}>
                    ✓ Request submitted successfully! Redirecting to your requests...
                </div>
            )}

            {error && (
                <div style={{
                    padding: "15px",
                    marginBottom: "20px",
                    backgroundColor: "#ffebee",
                    color: "#f44336",
                    borderRadius: "6px",
                    border: "2px solid #f44336"
                }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} style={{
                backgroundColor: "#fff",
                padding: "30px",
                borderRadius: "8px",
                border: "1px solid #ddd"
            }}>
                {/* Date */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Date *
                    </label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                    />
                </div>

                {/* Category */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Category *
                    </label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                    >
                        <option value="LATE">Late Arrival</option>
                        <option value="ABSENT">Absent</option>
                        <option value="TECHNICAL">Technical Issue</option>
                        <option value="MEDICAL">Medical</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>

                {/* Reason */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Reason / Explanation *
                    </label>
                    <textarea
                        name="reason"
                        value={formData.reason}
                        onChange={handleChange}
                        required
                        rows="5"
                        placeholder="Please explain the reason for your request..."
                        style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px",
                            fontFamily: "inherit",
                            resize: "vertical"
                        }}
                    />
                </div>

                {/* Attachment */}
                <div style={{ marginBottom: "25px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Attachment (Optional)
                    </label>
                    <input
                        type="file"
                        id="attachment-input"
                        onChange={handleFileChange}
                        accept="image/*,.pdf"
                        style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                    />
                    <p style={{ fontSize: "12px", color: "#666", marginTop: "5px" }}>
                        Accepted formats: Images (JPG, PNG) or PDF. Max 5MB.
                    </p>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading || success}
                    style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: loading || success ? "#ccc" : "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "16px",
                        fontWeight: "500",
                        cursor: loading || success ? "not-allowed" : "pointer"
                    }}
                >
                    {loading ? "Submitting..." : success ? "Submitted ✓" : "Submit Request"}
                </button>
            </form>

            {/* Info Box */}
            <div style={{
                marginTop: "30px",
                padding: "20px",
                backgroundColor: "#e3f2fd",
                borderRadius: "6px",
                border: "1px solid #2196F3"
            }}>
                <h4 style={{ marginTop: 0 }}>📌 Important Information</h4>
                <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
                    <li>Your request will be reviewed by a teacher/admin</li>
                    <li>You will be notified of the decision</li>
                    <li>Attach supporting documents if available (medical certificate, etc.)</li>
                    <li>Be honest and provide complete information</li>
                </ul>
            </div>
        </div>
    );
}

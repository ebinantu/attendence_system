import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function MySpecialEntries() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const navigate = useNavigate();

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        const token = localStorage.getItem("studentToken");

        if (!token) {
            navigate("/student/login");
            return;
        }

        try {
            const response = await axios.get(
                `http://127.0.0.1:8000/api/student/special-entries/?student_id=${token}`
            );
            setRequests(response.data.requests);
        } catch (err) {
            console.error("Failed to load requests", err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeStyle = (status) => {
        const styles = {
            PENDING: { backgroundColor: "#fff3e0", color: "#FF9800", border: "1px solid #FF9800" },
            APPROVED: { backgroundColor: "#e8f5e9", color: "#4CAF50", border: "1px solid #4CAF50" },
            REJECTED: { backgroundColor: "#ffebee", color: "#f44336", border: "1px solid #f44336" }
        };
        return styles[status] || styles.PENDING;
    };

    const getCategoryLabel = (category) => {
        const labels = {
            LATE: "Late Arrival",
            ABSENT: "Absent",
            TECHNICAL: "Technical Issue",
            MEDICAL: "Medical",
            OTHER: "Other"
        };
        return labels[category] || category;
    };

    const filteredRequests = filter === "ALL"
        ? requests
        : requests.filter(req => req.status === filter);

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading requests...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "30px"
            }}>
                <div>
                    <button
                        onClick={() => navigate("/student/dashboard")}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#2196F3",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer",
                            marginBottom: "10px"
                        }}
                    >
                        ← Back to Dashboard
                    </button>
                    <h2 style={{ margin: 0 }}>My Special Entry Requests</h2>
                </div>

                <button
                    onClick={() => navigate("/student/special-entry-form")}
                    style={{
                        padding: "12px 24px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontWeight: "500"
                    }}
                >
                    + New Request
                </button>
            </div>

            {/* Filter Tabs */}
            <div style={{
                display: "flex",
                gap: "10px",
                marginBottom: "30px",
                borderBottom: "2px solid #eee",
                paddingBottom: "10px"
            }}>
                {["ALL", "PENDING", "APPROVED", "REJECTED"].map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: filter === status ? "#2196F3" : "transparent",
                            color: filter === status ? "white" : "#666",
                            border: filter === status ? "none" : "1px solid #ddd",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: filter === status ? "500" : "normal"
                        }}
                    >
                        {status.charAt(0) + status.slice(1).toLowerCase()}
                        {status === "ALL" && ` (${requests.length})`}
                        {status !== "ALL" && ` (${requests.filter(r => r.status === status).length})`}
                    </button>
                ))}
            </div>

            {/* Requests List */}
            {filteredRequests.length === 0 ? (
                <div style={{
                    padding: "60px 20px",
                    textAlign: "center",
                    backgroundColor: "#fafafa",
                    borderRadius: "8px",
                    color: "#999"
                }}>
                    <p style={{ fontSize: "18px", margin: 0 }}>No requests found</p>
                    <button
                        onClick={() => navigate("/student/special-entry-form")}
                        style={{
                            marginTop: "20px",
                            padding: "10px 20px",
                            backgroundColor: "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                        }}
                    >
                        Submit Your First Request
                    </button>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    {filteredRequests.map(request => (
                        <div
                            key={request.id}
                            style={{
                                backgroundColor: "#fff",
                                border: "1px solid #ddd",
                                borderRadius: "8px",
                                padding: "20px",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                            }}
                        >
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "start",
                                marginBottom: "15px"
                            }}>
                                <div>
                                    <h3 style={{ margin: "0 0 5px 0" }}>
                                        {getCategoryLabel(request.category)}
                                    </h3>
                                    <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>
                                        Date: {new Date(request.date).toLocaleDateString()}
                                    </p>
                                </div>

                                <span style={{
                                    padding: "6px 16px",
                                    borderRadius: "16px",
                                    fontSize: "13px",
                                    fontWeight: "500",
                                    ...getStatusBadgeStyle(request.status)
                                }}>
                                    {request.status}
                                </span>
                            </div>

                            <div style={{
                                marginBottom: "15px",
                                padding: "15px",
                                backgroundColor: "#fafafa",
                                borderRadius: "6px"
                            }}>
                                <strong style={{ fontSize: "14px", color: "#666" }}>Reason:</strong>
                                <p style={{ margin: "5px 0 0 0", lineHeight: "1.6" }}>
                                    {request.reason}
                                </p>
                            </div>

                            {request.attachment_url && (
                                <div style={{ marginBottom: "15px" }}>
                                    <a
                                        href={`http://127.0.0.1:8000${request.attachment_url}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            color: "#2196F3",
                                            textDecoration: "none",
                                            fontSize: "14px"
                                        }}
                                    >
                                        📎 View Attachment
                                    </a>
                                </div>
                            )}

                            {request.teacher_remarks && (
                                <div style={{
                                    padding: "15px",
                                    backgroundColor: request.status === "APPROVED" ? "#e8f5e9" : "#ffebee",
                                    borderRadius: "6px",
                                    borderLeft: `4px solid ${request.status === "APPROVED" ? "#4CAF50" : "#f44336"}`
                                }}>
                                    <strong style={{ fontSize: "14px" }}>Teacher's Remarks:</strong>
                                    <p style={{ margin: "5px 0 0 0" }}>
                                        {request.teacher_remarks}
                                    </p>
                                    {request.reviewed_by && (
                                        <p style={{
                                            margin: "10px 0 0 0",
                                            fontSize: "12px",
                                            color: "#666"
                                        }}>
                                            Reviewed by: {request.reviewed_by} • {new Date(request.reviewed_at).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div style={{
                                marginTop: "15px",
                                paddingTop: "15px",
                                borderTop: "1px solid #eee",
                                fontSize: "12px",
                                color: "#999"
                            }}>
                                Submitted on: {new Date(request.created_at).toLocaleString()}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

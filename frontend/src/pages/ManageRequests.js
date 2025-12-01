import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function ManageRequests() {
    const [requests, setRequests] = useState([]);
    const [filter, setFilter] = useState("PENDING");
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const fetchRequests = useCallback(async () => {
        setLoading(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/admin/special-entries/");
            let filtered = response.data;

            if (filter !== "ALL") {
                filtered = response.data.filter(req => req.status === filter);
            }

            setRequests(filtered);
        } catch (error) {
            console.error("Error fetching requests:", error);
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleAction = async (requestId, action, remarks = "") => {
        setProcessingId(requestId);
        try {
            await axios.post(`http://127.0.0.1:8000/api/admin/special-entry/${requestId}/${action}/`, {
                remarks: remarks || ""
            });
            fetchRequests();
        } catch (error) {
            alert("Failed to process request");
        } finally {
            setProcessingId(null);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "PENDING": return "#FF9800";
            case "APPROVED": return "#4CAF50";
            case "REJECTED": return "#f44336";
            default: return "#999";
        }
    };

    const RequestCard = ({ request }) => {
        const [showRemarks, setShowRemarks] = useState(false);
        const [remarks, setRemarks] = useState("");

        return (
            <div style={{
                backgroundColor: "#fff",
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "20px",
                marginBottom: "16px"
            }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "16px" }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                            <h3 style={{ margin: 0, fontSize: "16px" }}>{request.student_name}</h3>
                            <span style={{
                                padding: "4px 12px",
                                backgroundColor: `${getStatusColor(request.status)}20`,
                                color: getStatusColor(request.status),
                                borderRadius: "12px",
                                fontSize: "12px",
                                fontWeight: "500"
                            }}>
                                {request.status}
                            </span>
                        </div>
                        <p style={{ margin: "4px 0", color: "#666", fontSize: "14px" }}>
                            Reg No: {request.student_reg_no}
                        </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                        <p style={{ margin: 0, fontSize: "12px", color: "#999" }}>
                            Submitted: {new Date(request.created_at).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                <div style={{
                    backgroundColor: "#f5f5f5",
                    padding: "16px",
                    borderRadius: "6px",
                    marginBottom: "16px"
                }}>
                    <div style={{ marginBottom: "12px" }}>
                        <strong style={{ fontSize: "12px", color: "#666" }}>Date:</strong>
                        <p style={{ margin: "4px 0", fontSize: "14px" }}>
                            {new Date(request.date).toLocaleDateString()}
                        </p>
                    </div>
                    <div style={{ marginBottom: "12px" }}>
                        <strong style={{ fontSize: "12px", color: "#666" }}>Category:</strong>
                        <p style={{ margin: "4px 0", fontSize: "14px" }}>
                            {request.category}
                        </p>
                    </div>
                    <div>
                        <strong style={{ fontSize: "12px", color: "#666" }}>Reason:</strong>
                        <p style={{ margin: "4px 0", fontSize: "14px", lineHeight: "1.6" }}>
                            {request.reason}
                        </p>
                    </div>
                    {request.attachment && (
                        <div style={{ marginTop: "12px" }}>
                            <a
                                href={`http://127.0.0.1:8000${request.attachment}`}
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
                </div>

                {request.teacher_remarks && (
                    <div style={{
                        padding: "12px",
                        backgroundColor: "#e3f2fd",
                        borderLeft: "3px solid #2196F3",
                        borderRadius: "4px",
                        marginBottom: "16px"
                    }}>
                        <strong style={{ fontSize: "12px", color: "#1976d2" }}>Admin Remarks:</strong>
                        <p style={{ margin: "4px 0", fontSize: "14px" }}>
                            {request.teacher_remarks}
                        </p>
                    </div>
                )}

                {request.status === "PENDING" && (
                    <div>
                        {!showRemarks ? (
                            <div style={{ display: "flex", gap: "10px" }}>
                                <button
                                    onClick={() => handleAction(request.id, "approve")}
                                    disabled={processingId === request.id}
                                    style={{
                                        padding: "10px 20px",
                                        backgroundColor: "#4CAF50",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "6px",
                                        cursor: processingId === request.id ? "not-allowed" : "pointer",
                                        fontSize: "14px",
                                        fontWeight: "500"
                                    }}
                                >
                                    ✓ Approve
                                </button>
                                <button
                                    onClick={() => setShowRemarks(true)}
                                    disabled={processingId === request.id}
                                    style={{
                                        padding: "10px 20px",
                                        backgroundColor: "#f44336",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "6px",
                                        cursor: processingId === request.id ? "not-allowed" : "pointer",
                                        fontSize: "14px",
                                        fontWeight: "500"
                                    }}
                                >
                                    ✗ Reject
                                </button>
                            </div>
                        ) : (
                            <div>
                                <textarea
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    placeholder="Add remarks for rejection..."
                                    style={{
                                        width: "100%",
                                        padding: "12px",
                                        border: "1px solid #ccc",
                                        borderRadius: "4px",
                                        fontSize: "14px",
                                        marginBottom: "10px",
                                        minHeight: "80px"
                                    }}
                                />
                                <div style={{ display: "flex", gap: "10px" }}>
                                    <button
                                        onClick={() => handleAction(request.id, "reject", remarks)}
                                        style={{
                                            padding: "10px 20px",
                                            backgroundColor: "#f44336",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            fontSize: "14px"
                                        }}
                                    >
                                        Confirm Rejection
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowRemarks(false);
                                            setRemarks("");
                                        }}
                                        style={{
                                            padding: "10px 20px",
                                            backgroundColor: "#999",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            fontSize: "14px"
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
            <h2 style={{ marginBottom: "10px" }}>Manage Student Requests</h2>
            <p style={{ color: "#666", marginBottom: "30px" }}>
                Review and process special entry requests from students
            </p>

            {/* Filter Tabs */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "30px" }}>
                {["PENDING", "APPROVED", "REJECTED", "ALL"].map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: filter === status ? "#2196F3" : "transparent",
                            color: filter === status ? "white" : "#666",
                            border: filter === status ? "none" : "1px solid #ddd",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: filter === status ? "500" : "normal",
                            fontSize: "14px"
                        }}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Requests List */}
            {requests.length === 0 ? (
                <div style={{
                    textAlign: "center",
                    padding: "60px",
                    backgroundColor: "#fafafa",
                    borderRadius: "8px"
                }}>
                    <p style={{ fontSize: "18px", color: "#999" }}>
                        No {filter.toLowerCase()} requests found
                    </p>
                </div>
            ) : (
                <div>
                    {requests.map(request => (
                        <RequestCard key={request.id} request={request} />
                    ))}
                </div>
            )}
        </div>
    );
}

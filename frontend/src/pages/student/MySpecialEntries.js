import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaPlus, FaRegFileAlt, FaPaperclip, FaFilter } from "react-icons/fa";
import "./style2.css";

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
            setRequests(response.data.requests || []);
        } catch (err) {
            console.error("Failed to load requests", err);
        } finally {
            setLoading(false);
        }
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
        return (
            <div className="loader-container">
                <div className="loader"></div>
                <p>Syncing Requests...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-content-theme">
            <div className="entries-page-wrapper">
                {/* Header Section */}
                <header className="entries-header">
                    <div className="header-text">
                        <button className="btn-back-link" onClick={() => navigate("/student/dashboard")}>
                            <FaArrowLeft /> Dashboard
                        </button>
                        <h1>My Requests</h1>
                        <p>Track your submitted excuses and special entries</p>
                    </div>
                    <button className="btn-new-request" onClick={() => navigate("/student/special-entry-form")}>
                        <FaPlus /> New Request
                    </button>
                </header>

                {/* Filter Navigation */}
                <div className="filter-nav-glass">
                    <div className="filter-label"><FaFilter /> Filter:</div>
                    {["ALL", "PENDING", "APPROVED", "REJECTED"].map(status => (
                        <button
                            key={status}
                            className={`filter-tab ${filter === status ? "active" : ""}`}
                            onClick={() => setFilter(status)}
                        >
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                            <span className="count-bubble">
                                {status === "ALL" ? requests.length : requests.filter(r => r.status === status).length}
                            </span>
                        </button>
                    ))}
                </div>

                {/* List of Request Cards */}
                {filteredRequests.length === 0 ? (
                    <div className="empty-state-card">
                        <FaRegFileAlt className="empty-icon" />
                        <p>No records found for this category</p>
                    </div>
                ) : (
                    <div className="requests-stack">
                        {filteredRequests.map(request => (
                            <div key={request.id} className="entry-glass-card">
                                <div className="card-header">
                                    <div className="category-info">
                                        <h3>{getCategoryLabel(request.category)}</h3>
                                        <span className="date-text">Submitted: {new Date(request.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <span className={`status-pill ${request.status.toLowerCase()}`}>
                                        {request.status}
                                    </span>
                                </div>

                                <div className="reason-content">
                                    <label>Justification</label>
                                    <p>{request.reason}</p>
                                </div>

                                {request.attachment_url && (
                                    <div className="attachment-footer">
                                        <a href={`http://127.0.0.1:8000${request.attachment_url}`} target="_blank" rel="noopener noreferrer">
                                            <FaPaperclip /> View Evidence
                                        </a>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
// src/pages/AttendanceHistory.js
import React, { useEffect, useState } from "react";
import api from "../api";

export default function AttendanceHistory() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);
    const [filter, setFilter] = useState("all"); // all, today, week
    const [selectedMonth, setSelectedMonth] = useState("");
    const [selectedYear, setSelectedYear] = useState("");

    // Generate year options (current year and 2 previous years)
    const currentYear = new Date().getFullYear();
    const yearOptions = [currentYear, currentYear - 1, currentYear - 2];

    const monthOptions = [
        { value: "", label: "All Months" },
        { value: "1", label: "January" },
        { value: "2", label: "February" },
        { value: "3", label: "March" },
        { value: "4", label: "April" },
        { value: "5", label: "May" },
        { value: "6", label: "June" },
        { value: "7", label: "July" },
        { value: "8", label: "August" },
        { value: "9", label: "September" },
        { value: "10", label: "October" },
        { value: "11", label: "November" },
        { value: "12", label: "December" },
    ];

    useEffect(() => {
        fetchRecords();
    }, [selectedMonth, selectedYear]);

    const fetchRecords = () => {
        setLoading(true);
        const params = {};
        if (selectedYear) params.year = selectedYear;
        if (selectedMonth) params.month = selectedMonth;

        api.get("/attendance/", { params })
            .then(res => setRecords(res.data))
            .catch(() => setRecords([]))
            .finally(() => setLoading(false));
    };

    const handleDownload = () => {
        setDownloading(true);
        const params = {};
        if (selectedYear) params.year = selectedYear;
        if (selectedMonth) params.month = selectedMonth;

        // Use fetch instead of axios for blob download
        const queryString = new URLSearchParams(params).toString();
        const url = `http://localhost:8000/api/admin/attendance/download/${queryString ? `?${queryString}` : ''}`;

        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                // Create a download link
                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = downloadUrl;

                // Create filename based on filters
                const filename = `attendance_${selectedYear || 'all'}_${selectedMonth || 'all'}.csv`;
                link.download = filename;

                document.body.appendChild(link);
                link.click();
                link.remove();
                window.URL.revokeObjectURL(downloadUrl);
            })
            .catch(err => {
                console.error("Download failed:", err);
                alert("Failed to download attendance data. Please try again.");
            })
            .finally(() => setDownloading(false));
    };

    const getFilteredRecords = () => {
        // If month/year filters are active, don't apply quick filters
        if (selectedMonth || selectedYear) {
            return records;
        }

        // Apply quick filters only when month/year filters are not active
        if (filter === "today") {
            const today = new Date().toDateString();
            return records.filter(r => new Date(r.timestamp).toDateString() === today);
        } else if (filter === "week") {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return records.filter(r => new Date(r.timestamp) >= weekAgo);
        }
        return records;
    };

    const handleResetFilters = () => {
        setSelectedMonth("");
        setSelectedYear("");
        setFilter("all");
        fetchRecords();
    };

    const handleQuickFilterChange = (newFilter) => {
        // Clear month/year filters when using quick filters
        setSelectedMonth("");
        setSelectedYear("");
        setFilter(newFilter);
    };

    const handleMonthChange = (month) => {
        setSelectedMonth(month);
        setFilter("all"); // Reset quick filter
    };

    const handleYearChange = (year) => {
        setSelectedYear(year);
        setFilter("all"); // Reset quick filter
    };

    const filteredRecords = getFilteredRecords();

    // Get entry type badge color
    const getEntryTypeBadge = (entryType, isLate) => {
        if (entryType === 'SPECIAL') {
            return { bg: '#E3F2FD', color: '#1976D2', text: 'Special' };
        } else if (isLate || entryType === 'LATE') {
            return { bg: '#FFF3E0', color: '#F57C00', text: 'Late' };
        } else {
            return { bg: '#E8F5E9', color: '#388E3C', text: 'On Time' };
        }
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
            {/* Header Section */}
            <div style={{ marginBottom: "30px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: "28px", color: "#333" }}>Attendance History</h2>
                    <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
                        Total records: {records.length} {selectedMonth || selectedYear ? `(filtered)` : ''}
                    </p>
                </div>
                <button
                    onClick={handleDownload}
                    disabled={downloading}
                    style={{
                        padding: "12px 24px",
                        backgroundColor: downloading ? "#ccc" : "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: downloading ? "not-allowed" : "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                    }}
                    onMouseOver={(e) => {
                        if (!downloading) e.target.style.backgroundColor = "#45a049";
                    }}
                    onMouseOut={(e) => {
                        if (!downloading) e.target.style.backgroundColor = "#4CAF50";
                    }}
                >
                    <span style={{ fontSize: "18px" }}>⬇</span>
                    {downloading ? "Downloading..." : "Download CSV"}
                </button>
            </div>

            {/* Filter Section */}
            <div style={{
                backgroundColor: "#f8f9fa",
                padding: "20px",
                borderRadius: "8px",
                marginBottom: "20px",
                border: "1px solid #e0e0e0"
            }}>
                <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", alignItems: "center" }}>
                    <div style={{ flex: "0 0 auto" }}>
                        <label style={{ display: "block", marginBottom: "5px", fontWeight: "500", fontSize: "13px", color: "#555" }}>
                            Year
                        </label>
                        <select
                            value={selectedYear}
                            onChange={(e) => handleYearChange(e.target.value)}
                            style={{
                                padding: "10px 15px",
                                borderRadius: "6px",
                                border: "1px solid #ddd",
                                fontSize: "14px",
                                minWidth: "120px",
                                cursor: "pointer",
                                backgroundColor: "white"
                            }}
                        >
                            <option value="">All Years</option>
                            {yearOptions.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ flex: "0 0 auto" }}>
                        <label style={{ display: "block", marginBottom: "5px", fontWeight: "500", fontSize: "13px", color: "#555" }}>
                            Month
                        </label>
                        <select
                            value={selectedMonth}
                            onChange={(e) => handleMonthChange(e.target.value)}
                            style={{
                                padding: "10px 15px",
                                borderRadius: "6px",
                                border: "1px solid #ddd",
                                fontSize: "14px",
                                minWidth: "150px",
                                cursor: "pointer",
                                backgroundColor: "white"
                            }}
                        >
                            {monthOptions.map(month => (
                                <option key={month.value} value={month.value}>{month.label}</option>
                            ))}
                        </select>
                    </div>

                    {(selectedMonth || selectedYear) && (
                        <button
                            onClick={handleResetFilters}
                            style={{
                                padding: "10px 20px",
                                backgroundColor: "transparent",
                                color: "#d32f2f",
                                border: "1px solid #d32f2f",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "14px",
                                fontWeight: "500",
                                marginTop: "20px",
                                transition: "all 0.3s ease"
                            }}
                            onMouseOver={(e) => {
                                e.target.style.backgroundColor = "#d32f2f";
                                e.target.style.color = "white";
                            }}
                            onMouseOut={(e) => {
                                e.target.style.backgroundColor = "transparent";
                                e.target.style.color = "#d32f2f";
                            }}
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            </div>

            {/* Quick Filter Tabs */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "30px" }}>
                {["all", "today", "week"].map(f => (
                    <button
                        key={f}
                        onClick={() => handleQuickFilterChange(f)}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: filter === f && !selectedMonth && !selectedYear ? "#2196F3" : "transparent",
                            color: filter === f && !selectedMonth && !selectedYear ? "white" : "#666",
                            border: filter === f && !selectedMonth && !selectedYear ? "none" : "1px solid #ddd",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: filter === f && !selectedMonth && !selectedYear ? "600" : "normal",
                            textTransform: "capitalize",
                            fontSize: "14px",
                            transition: "all 0.3s ease"
                        }}
                    >
                        {f} {f === "all" && `(${records.length})`}
                        {f === "today" && filter === "today" && !selectedMonth && !selectedYear && `(${getFilteredRecords().length})`}
                        {f === "week" && filter === "week" && !selectedMonth && !selectedYear && `(${getFilteredRecords().length})`}
                    </button>
                ))}
            </div>

            {/* Table Section */}
            {filteredRecords.length === 0 ? (
                <div style={{
                    textAlign: "center",
                    padding: "60px",
                    backgroundColor: "#fafafa",
                    borderRadius: "8px",
                    border: "1px solid #e0e0e0"
                }}>
                    <p style={{ fontSize: "18px", color: "#999", margin: 0 }}>No attendance records found</p>
                    {(selectedMonth || selectedYear) && (
                        <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
                            Try adjusting your filters
                        </p>
                    )}
                </div>
            ) : (
                <div style={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e0e0e0",
                    overflow: "hidden",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                }}>
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
                            <thead style={{ backgroundColor: "#f5f5f5" }}>
                                <tr>
                                    <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd", fontWeight: "600", color: "#333", width: "60px" }}>
                                        #
                                    </th>
                                    <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd", fontWeight: "600", color: "#333" }}>
                                        Student Name
                                    </th>
                                    <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd", fontWeight: "600", color: "#333" }}>
                                        Reg No
                                    </th>
                                    <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd", fontWeight: "600", color: "#333" }}>
                                        Date
                                    </th>
                                    <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd", fontWeight: "600", color: "#333" }}>
                                        Time
                                    </th>
                                    <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd", fontWeight: "600", color: "#333" }}>
                                        Entry Type
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRecords.map((r, index) => {
                                    const badge = getEntryTypeBadge(r.entry_type, r.is_late);
                                    return (
                                        <tr
                                            key={r.id}
                                            style={{
                                                backgroundColor: index % 2 === 0 ? "#fff" : "#fafafa",
                                                transition: "background-color 0.2s ease"
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f0f7ff"}
                                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? "#fff" : "#fafafa"}
                                        >
                                            <td style={{ padding: "14px 15px", color: "#999", fontSize: "13px", fontWeight: "500" }}>
                                                {index + 1}
                                            </td>
                                            <td style={{ padding: "14px 15px", fontWeight: "500", color: "#333" }}>
                                                {r.student_name}
                                            </td>
                                            <td style={{ padding: "14px 15px", color: "#666" }}>
                                                {r.reg_no}
                                            </td>
                                            <td style={{ padding: "14px 15px", color: "#666" }}>
                                                {new Date(r.timestamp).toLocaleDateString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </td>
                                            <td style={{ padding: "14px 15px", color: "#666" }}>
                                                {new Date(r.timestamp).toLocaleTimeString('en-IN', {
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </td>
                                            <td style={{ padding: "14px 15px" }}>
                                                <span style={{
                                                    padding: "5px 12px",
                                                    borderRadius: "12px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    backgroundColor: badge.bg,
                                                    color: badge.color
                                                }}>
                                                    {badge.text}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

import React, { useState, useEffect } from "react";
import axios from "axios";

export default function AttendanceSettings() {
    const [settings, setSettings] = useState({
        start_time: "08:00",
        end_time: "10:00",
        grace_period_minutes: 15,
        is_active: true
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/admin/attendance-window/");
            setSettings({
                start_time: response.data.start_time,
                end_time: response.data.end_time,
                grace_period_minutes: response.data.grace_period_minutes,
                is_active: response.data.is_active
            });
        } catch (error) {
            console.error("Error fetching settings:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/admin/attendance-window/update/",
                settings
            );

            if (response.data.success) {
                setMessage("✓ Settings saved successfully!");
                setMessageType("success");
            }
        } catch (error) {
            setMessage("✗ Failed to save settings");
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
            <h2 style={{ marginBottom: "10px" }}>Attendance Time Window Settings</h2>
            <p style={{ color: "#666", marginBottom: "30px" }}>
                Configure when students can mark their attendance
            </p>

            {message && (
                <div style={{
                    padding: "15px",
                    marginBottom: "20px",
                    backgroundColor: messageType === "success" ? "#e8f5e9" : "#ffebee",
                    color: messageType === "success" ? "#4CAF50" : "#f44336",
                    borderRadius: "6px",
                    border: `2px solid ${messageType === "success" ? "#4CAF50" : "#f44336"}`
                }}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSave}>
                <div style={{
                    backgroundColor: "#fff",
                    padding: "30px",
                    borderRadius: "8px",
                    border: "1px solid #ddd"
                }}>
                    {/* Enable/Disable Toggle */}
                    <div style={{ marginBottom: "30px" }}>
                        <label style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            cursor: "pointer"
                        }}>
                            <input
                                type="checkbox"
                                checked={settings.is_active}
                                onChange={(e) => setSettings({ ...settings, is_active: e.target.checked })}
                                style={{
                                    width: "20px",
                                    height: "20px",
                                    cursor: "pointer"
                                }}
                            />
                            <span style={{ fontWeight: "500", fontSize: "16px" }}>
                                Enable Attendance Time Window
                            </span>
                        </label>
                        <p style={{ marginTop: "8px", marginLeft: "32px", color: "#666", fontSize: "14px" }}>
                            When disabled, students can mark attendance at any time
                        </p>
                    </div>

                    {/* Start Time */}
                    <div style={{ marginBottom: "24px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            Start Time
                        </label>
                        <input
                            type="time"
                            value={settings.start_time}
                            onChange={(e) => setSettings({ ...settings, start_time: e.target.value })}
                            disabled={!settings.is_active}
                            style={{
                                width: "100%",
                                maxWidth: "200px",
                                padding: "12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "16px"
                            }}
                        />
                        <p style={{ marginTop: "6px", fontSize: "13px", color: "#666" }}>
                            Attendance window opens at this time
                        </p>
                    </div>

                    {/* End Time */}
                    <div style={{ marginBottom: "24px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            End Time
                        </label>
                        <input
                            type="time"
                            value={settings.end_time}
                            onChange={(e) => setSettings({ ...settings, end_time: e.target.value })}
                            disabled={!settings.is_active}
                            style={{
                                width: "100%",
                                maxWidth: "200px",
                                padding: "12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "16px"
                            }}
                        />
                        <p style={{ marginTop: "6px", fontSize: "13px", color: "#666" }}>
                            Attendance window closes at this time
                        </p>
                    </div>

                    {/* Grace Period */}
                    <div style={{ marginBottom: "30px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            Grace Period (minutes)
                        </label>
                        <input
                            type="number"
                            value={settings.grace_period_minutes}
                            onChange={(e) => setSettings({ ...settings, grace_period_minutes: parseInt(e.target.value) })}
                            disabled={!settings.is_active}
                            min="0"
                            max="60"
                            style={{
                                width: "100%",
                                maxWidth: "200px",
                                padding: "12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "16px"
                            }}
                        />
                        <p style={{ marginTop: "6px", fontSize: "13px", color: "#666" }}>
                            Students arriving after this period (from start time) will be marked as late
                        </p>
                    </div>

                    {/* Info Box */}
                    <div style={{
                        padding: "16px",
                        backgroundColor: "#e3f2fd",
                        borderRadius: "6px",
                        marginBottom: "24px"
                    }}>
                        <strong style={{ color: "#1976d2" }}>ℹ️ Current Configuration:</strong>
                        <p style={{ margin: "8px 0 0 0", color: "#666", lineHeight: "1.6" }}>
                            {settings.is_active ? (
                                <>
                                    Attendance window: <strong>{settings.start_time}</strong> to <strong>{settings.end_time}</strong>
                                    <br />
                                    Students arriving after <strong>{settings.start_time}</strong> + {settings.grace_period_minutes} minutes will be marked as late
                                </>
                            ) : (
                                "Time window is disabled. Students can mark attendance at any time."
                            )}
                        </p>
                    </div>

                    {/* Save Button */}
                    <button
                        type="submit"
                        disabled={saving}
                        style={{
                            padding: "14px 32px",
                            backgroundColor: saving ? "#ccc" : "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "16px",
                            fontWeight: "500",
                            cursor: saving ? "not-allowed" : "pointer",
                            width: "100%"
                        }}
                    >
                        {saving ? "Saving..." : "Save Settings"}
                    </button>
                </div>
            </form>
        </div>
    );
}

import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function QuickAttendance() {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const intervalRef = useRef(null);

    const [isCameraOn, setIsCameraOn] = useState(false);
    const [isScanning, setIsScanning] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [lastRecognized, setLastRecognized] = useState(null);
    const [windowStatus, setWindowStatus] = useState(null);
    const teacherData = JSON.parse(localStorage.getItem("teacherData"));
    const teacherId = teacherData?.id;
    // Check attendance window on mount
    useEffect(() => {
        checkAttendanceWindow();
        const interval = setInterval(checkAttendanceWindow, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const checkAttendanceWindow = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/attendance-window/check/");
            setWindowStatus(response.data);
        } catch (error) {
            console.error("Error checking window:", error);
        }
    };

    // Start Camera
    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoRef.current.srcObject = stream;
            setIsCameraOn(true);
            setFeedback(null);
            setMessage("Camera ready. Click 'Start Recognition' to begin.");
        } catch (error) {
            console.error("Camera start error:", error);
            setMessage("Camera access denied. Please allow camera access.");
            setFeedback("error");
        }
    };

    // Stop Camera
    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        stopScanning();
        setIsCameraOn(false);
        setFeedback(null);
        setMessage("");
    };

    // Start scanning for faces
    const startScanning = () => {
        if (!isCameraOn) {
            setMessage("Please start camera first!");
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Set canvas dimensions immediately since video is already playing
        // Don't rely on onloadedmetadata as it already fired when camera started
        const setCanvasDimensions = () => {
            if (video.videoWidth > 0 && video.videoHeight > 0) {
                const displayWidth = 640;
                const aspectRatio = video.videoHeight / video.videoWidth;
                const displayHeight = displayWidth * aspectRatio;

                canvas.width = displayWidth;
                canvas.height = displayHeight;
                return true;
            }
            return false;
        };

        // Try to set dimensions immediately
        if (!setCanvasDimensions()) {
            // If video dimensions not ready yet, wait for them
            video.onloadedmetadata = setCanvasDimensions;
        }

        setIsScanning(true);
        setMessage("🔍 Scanning for faces...");
        intervalRef.current = setInterval(() => captureAndAnalyze(), 500);
    };

    // Stop scanning
    const stopScanning = () => {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setIsScanning(false);

        // Clear canvas
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext("2d");
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }
    };

    // Capture frame and analyze
    const captureAndAnalyze = async () => {
        const video = videoRef.current;
        if (!video || !video.videoWidth) return;

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);

        canvas.toBlob(async blob => {
            const formData = new FormData();
            formData.append("frame", blob);
            formData.append("teacher_id", teacherId);
            try {
                const res = await axios.post("http://127.0.0.1:8000/api/face/analyze/", formData);
                drawBoxes(res.data.faces);
            } catch (err) {
                console.error("Face analysis error:", err);
            }
        }, "image/jpeg");
    };

    // Draw bounding boxes on canvas
    const drawBoxes = (faces) => {
        const canvas = canvasRef.current;
        const video = videoRef.current;

        if (!canvas || !video) return;

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Calculate scale factor from actual video size to canvas/display size
        const scale = canvas.width / video.videoWidth;

        faces.forEach(face => {
            const [x1, y1, x2, y2] = face.bbox;

            // Determine box color based on status
            let boxColor = "#f44336";  // Red for unknown/spoof
            let labelText = face.name;

            if (face.name === "Spoof") {
                boxColor = "#D32F2F";  // Dark red for spoof
                labelText = "⚠️ Spoof Detected";
            } else if (face.matched) {
                boxColor = "#4CAF50";  // Green for matched
            }

            // Scale the coordinates to match the canvas size
            const scaledX = x1 * scale;
            const scaledY = y1 * scale;
            const scaledWidth = (x2 - x1) * scale;
            const scaledHeight = (y2 - y1) * scale;

            // Draw box
            ctx.strokeStyle = boxColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(scaledX, scaledY, scaledWidth, scaledHeight);

            // Draw name label with background
            ctx.font = "bold 18px Arial";
            ctx.fillStyle = boxColor;

            // Draw background for text
            const textWidth = ctx.measureText(labelText).width;
            ctx.fillRect(scaledX, scaledY - 30, textWidth + 10, 25);

            // Draw text
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(labelText, scaledX + 5, scaledY - 10);

            // Update last recognized info
            if (face.matched && face.name !== "Unknown" && face.name !== "Spoof") {
                setLastRecognized({
                    name: face.name,
                    time: new Date()
                });
                setMessage(`✓ Recognized: ${face.name}`);
                setFeedback("success");
            }
        });
    };

    // Mark attendance with current recognized face
    const markAttendanceNow = async () => {
        if (!lastRecognized) {
            setMessage("⚠ No face recognized yet. Please wait for recognition.");
            setFeedback("warning");
            return;
        }

        // Check window status
        if (windowStatus && !windowStatus.can_mark_attendance) {
            setMessage(`⚠ ${windowStatus.message}`);
            setFeedback("warning");
            return;
        }

        await submitAttendance();
    };

    // Submit attendance
    const submitAttendance = async () => {
        setLoading(true);
        setMessage("Processing attendance...");

        try {
            // Capture current frame
            const canvas = document.createElement("canvas");
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(videoRef.current, 0, 0);

            const blob = await new Promise(resolve =>
                canvas.toBlob(resolve, "image/jpeg", 0.95)
            );

            const formData = new FormData();
            formData.append("image", blob);
            formData.append("teacher_id", teacherId);

            const response = await axios.post(
                "http://127.0.0.1:8000/api/student/quick-attendance/",
                formData
            );

            if (response.data.success) {
                setFeedback(response.data.feedback);

                if (response.data.already_marked) {
                    setMessage(`✓ ${response.data.student}, you already marked attendance today!`);
                } else if (response.data.is_late) {
                    setMessage(`⚠ ${response.data.student}, attendance marked(Late arrival)`);
                } else {
                    setMessage(`✓ ${response.data.student}, attendance marked successfully!`);
                }

                // Refresh window status after marking
                checkAttendanceWindow();
            } else {
                setFeedback("unknown");
                setMessage(response.data.error || "Face not recognized");
            }
        } catch (error) {
            // Check if it's a spoof detection error (403 status)
            if (error.response && error.response.status === 403) {
                setFeedback("spoof");
                setMessage("🚫 Spoof detected – attendance not allowed! Please use your real face, not a photo or screen.");
            } else if (error.response && error.response.data) {
                // Handle other specific feedback types
                const feedbackType = error.response.data.feedback;
                if (feedbackType === "spoof") {
                    setFeedback("spoof");
                    setMessage("🚫 Spoof detected – attendance not allowed! Please use your real face, not a photo or screen.");
                } else {
                    setFeedback(feedbackType || "unknown");
                    setMessage(error.response.data.error || "✗ Error marking attendance. Please try again.");
                }
            } else {
                setFeedback("unknown");
                setMessage("✗ Error marking attendance. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const getFeedbackColor = () => {
        switch (feedback) {
            case "success":
                return "#4CAF50";
            case "late":
                return "#FF9800";
            case "spoof":
                return "#D32F2F";  // Dark red for spoof detection
            case "unknown":
            case "warning":
                return "#f44336";
            default:
                return "#2196F3";
        }
    };

    return (
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>

            <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
                Quick Attendance Marking
            </h2>
            <p style={{ textAlign: "center", color: "#666", marginBottom: "30px" }}>
                No login required • Live face detection
            </p>

            {/* Window Status Display */}
            {windowStatus && (
                <div style={{
                    padding: "12px 20px",
                    marginBottom: "20px",
                    backgroundColor: windowStatus.can_mark_attendance ? "#e8f5e9" : "#fff3e0",
                    border: `2px solid ${windowStatus.can_mark_attendance ? "#4CAF50" : "#FF9800"} `,
                    borderRadius: "6px",
                    textAlign: "center"
                }}>
                    <strong style={{ color: windowStatus.can_mark_attendance ? "#2e7d32" : "#f57c00" }}>
                        {windowStatus.can_mark_attendance ?
                            `✓ Attendance Window Open ${windowStatus.window ? `(${windowStatus.window.start_time} - ${windowStatus.window.end_time})` : ''} ` :
                            `⚠ ${windowStatus.message} `
                        }
                    </strong>
                </div>
            )}


            {/* Control Buttons */}
            <div style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {!isCameraOn && (
                    <button
                        onClick={startCamera}
                        disabled={windowStatus && !windowStatus.can_mark_attendance}
                        style={{
                            padding: "12px 24px",
                            backgroundColor: (windowStatus && !windowStatus.can_mark_attendance) ? "#cccccc" : "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: (windowStatus && !windowStatus.can_mark_attendance) ? "not-allowed" : "pointer",
                            fontWeight: "500",
                            opacity: (windowStatus && !windowStatus.can_mark_attendance) ? 0.6 : 1
                        }}>
                        Start Camera
                    </button>
                )}


                {isCameraOn && !isScanning && (
                    <button onClick={startScanning} style={{
                        padding: "12px 24px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "500"
                    }}>
                        🔍 Start Recognition
                    </button>
                )}

                {isScanning && (
                    <>
                        <button onClick={stopScanning} style={{
                            padding: "12px 24px",
                            backgroundColor: "#FF9800",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "500"
                        }}>
                            ⏸ Stop Recognition
                        </button>
                        <button
                            onClick={markAttendanceNow}
                            disabled={loading || !lastRecognized}
                            style={{
                                padding: "12px 24px",
                                backgroundColor: loading || !lastRecognized ? "#ccc" : "#4CAF50",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: loading || !lastRecognized ? "not-allowed" : "pointer",
                                fontWeight: "500"
                            }}
                        >
                            {loading ? "Processing..." : "✓ Mark Attendance"}
                        </button>
                    </>
                )}

                {isCameraOn && (
                    <button onClick={stopCamera} style={{
                        padding: "12px 24px",
                        backgroundColor: "#f44336",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "500"
                    }}>
                        🛑 Stop Camera
                    </button>
                )}
            </div>

            {/* Feedback Message */}
            {message && (
                <div style={{
                    padding: "15px",
                    marginBottom: "20px",
                    backgroundColor: feedback ? `${getFeedbackColor()} 15` : "#e3f2fd",
                    color: feedback ? getFeedbackColor() : "#1976d2",
                    borderRadius: "6px",
                    border: `2px solid ${getFeedbackColor()} `,
                    textAlign: "center",
                    fontSize: "16px",
                    fontWeight: "500"
                }}>
                    {message}
                </div>
            )}

            {/* Video + Canvas Overlay */}
            <div style={{ position: "relative", width: "fit-content", margin: "0 auto" }}>
                <video ref={videoRef} autoPlay style={{ width: "640px", display: "block" }} />
                <canvas
                    ref={canvasRef}
                    style={{ position: "absolute", top: 0, left: 0 }}
                />
            </div>

            {/* Instructions */}
            <div style={{
                marginTop: "30px",
                padding: "20px",
                backgroundColor: "#f5f5f5",
                borderRadius: "6px"
            }}>
                <h3 style={{ marginTop: 0, marginBottom: "15px" }}>Instructions:</h3>
                <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
                    <li>Click "Start Camera" to activate your webcam</li>
                    <li>Click "Start Recognition" to begin live face detection</li>
                    <li>Position your face in view - green box means recognized</li>
                    <li>Click "Mark Attendance" when your face is recognized</li>
                    <li>Wait for confirmation message</li>
                </ol>
                <p style={{ marginTop: "15px", marginBottom: 0, fontSize: "14px", color: "#666" }}>
                    <strong>Note:</strong> Green boxes = Recognized faces | Red boxes = Unknown faces
                </p>
                <p style={{ marginTop: "10px", marginBottom: 0, fontSize: "14px", color: "#d32f2f" }}>
                    <strong>⚠️ Liveness Verification:</strong> Photos and video replays will be detected and rejected. Please use your real face.
                </p>
            </div>
        </div>
    );
}

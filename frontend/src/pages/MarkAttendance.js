import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function MarkAttendance() {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const intervalRef = useRef(null);

    const [isCameraOn, setIsCameraOn] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    // ---------------- Start Camera ----------------
    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoRef.current.srcObject = stream;
            setIsCameraOn(true);
        } catch (error) {
            console.error("Camera start error:", error);
        }
    };

    // ---------------- Stop Camera ----------------
    const stopCamera = () => {
        if (videoRef.current?.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        stopScanning();
        setIsCameraOn(false);
    };

    // ---------------- Start Face Scanning ----------------
    const startScanning = () => {
        if (!isCameraOn) return alert("Start camera first!");

        const video = videoRef.current;
        video.onloadedmetadata = () => {
            canvasRef.current.width = video.videoWidth;
            canvasRef.current.height = video.videoHeight;
        };

        intervalRef.current = setInterval(() => captureFrame(), 450);
        setIsScanning(true);
    };

    // ---------------- Stop Face Scanning ----------------
    const stopScanning = () => {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        setIsScanning(false);
    };

    // ---------------- Capture and Send Frame ----------------
    const captureFrame = () => {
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

            try {
                const res = await axios.post("http://127.0.0.1:8000/api/face/analyze/", formData);
                drawBoxes(res.data.faces);
            } catch (err) {
                console.error("Face API error:", err);
            }
        }, "image/jpeg");
    };

    // ---------------- Draw Bounding Boxes ----------------
    const drawBoxes = faces => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        faces.forEach(face => {
            const [x1, y1, x2, y2] = face.bbox;
            ctx.strokeStyle = face.matched ? "green" : "red";
            ctx.lineWidth = 3;
            ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

            ctx.font = "20px Arial";
            ctx.fillStyle = face.matched ? "green" : "red";
            ctx.fillText(face.name, x1, y1 - 10);
        });
    };

    return (
        <div style={{ padding: "10px" }}>
            <h2>Mark Attendance</h2>

            <div style={{ marginBottom: "10px" }}>
                {!isCameraOn && (
                    <button onClick={startCamera}>Start Camera</button>
                )}

                {isCameraOn && (
                    <button onClick={stopCamera} style={{ marginLeft: "10px" }}>
                        Stop Camera
                    </button>
                )}

                {isCameraOn && !isScanning && (
                    <button onClick={startScanning} style={{ marginLeft: "10px" }}>
                        Start Recognition
                    </button>
                )}

                {isScanning && (
                    <button onClick={stopScanning} style={{ marginLeft: "10px" }}>
                        Stop Recognition
                    </button>
                )}
            </div>

            <div style={{ position: "relative", width: "fit-content" }}>
                <video ref={videoRef} autoPlay style={{ width: "640px" }} />
                <canvas
                    ref={canvasRef}
                    style={{ position: "absolute", top: 0, left: 0 }}
                />
            </div>
        </div>
    );
}

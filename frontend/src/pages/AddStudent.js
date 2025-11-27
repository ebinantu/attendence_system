import React, { useState, useRef } from "react";
import axios from "axios";
import Webcam from "react-webcam";

function AddStudent() {
    const [name, setName] = useState("");
    const [regNo, setRegNo] = useState("");
    const [images, setImages] = useState([]);
    const [message, setMessage] = useState("");
    const [capturing, setCapturing] = useState(false);

    const webcamRef = useRef(null);

    const captureImages = async (count = 10, interval = 500) => {
        if (capturing) return; // prevent multiple clicks
        setCapturing(true);

        const captured = [];
        for (let i = 0; i < count; i++) {
            const imageSrc = webcamRef.current.getScreenshot();
            const blob = await (await fetch(imageSrc)).blob();
            const file = new File([blob], `image_${i}.jpg`, { type: "image/jpeg" });
            captured.push(file);
            await new Promise(res => setTimeout(res, interval));
        }

        setImages(captured);
        setMessage(`Captured ${captured.length} photos ✅`);
        setCapturing(false);
    };

    const submitForm = async (e) => {
        e.preventDefault();
        if (images.length === 0) return setMessage("Please capture images first!");

        const formData = new FormData();
        formData.append("name", name);
        formData.append("reg_no", regNo);
        images.forEach(img => formData.append("images", img));

        try {
            await axios.post("http://127.0.0.1:8000/api/students/add/", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setMessage("Student added successfully ✅");
            setImages([]);
        } catch (err) {
            setMessage("Error: " + (err.response?.data?.error || err.message));
        }
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>Add Student (Live Camera)</h2>
            <form onSubmit={submitForm}>
                <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required /><br /><br />
                <input type="text" placeholder="Register Number" value={regNo} onChange={e => setRegNo(e.target.value)} required /><br /><br />

                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    width={320}
                    height={240}
                    videoConstraints={{ facingMode: "user" }}
                /><br /><br />

                <button type="button" onClick={() => captureImages(10)}>Capture 10 Photos</button><br /><br />
                <button type="submit">Submit Student</button>
            </form>

            <p>{message}</p>
            {images.length > 0 && <p>Captured {images.length} photos ✅</p>}
        </div>
    );
}

export default AddStudent;

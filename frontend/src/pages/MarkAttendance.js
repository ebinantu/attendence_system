import React, { useState } from "react";
import axios from "axios";

function MarkAttendance() {
    const [image, setImage] = useState(null);
    const [result, setResult] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        const form = new FormData();
        form.append("image", image);

        try {
            const res = await axios.post("http://127.0.0.1:8000/api/attendance/mark/", form);
            setResult(`Marked Present: ${res.data.student}`);
        } catch (err) {
            const msg = err.response?.data?.error || "Error marking attendance";
            setResult("❌ " + msg);
        }
    };

    return (
        <div style={{ padding: 20 }}>
            <h2>Mark Attendance</h2>

            <form onSubmit={submit}>
                <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
                <br /><br />
                <button>Submit</button>
            </form>

            <p>{result}</p>
        </div>
    );
}

export default MarkAttendance;

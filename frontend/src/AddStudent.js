import React, { useState } from "react";

export default function AddStudent() {
    const [name, setName] = useState("");
    const [regNo, setRegNo] = useState("");
    const [image, setImage] = useState(null);
    const [result, setResult] = useState(null);

    const handleSubmit = async () => {
        if (!name || !regNo || !image) {
            alert("Please fill all fields!");
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("reg_no", regNo);
        formData.append("image", image);

        const res = await fetch("http://127.0.0.1:8000/api/add-student/", {
            method: "POST",
            body: formData,
        });

        const data = await res.json();
        setResult(data);
    };

    return (
        <div style={{ padding: 20 }}>
            <h2>Add Student</h2>

            <input
                type="text"
                placeholder="Student Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
            <br /><br />

            <input
                type="text"
                placeholder="Register Number"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
            />
            <br /><br />

            <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}
            />
            <br /><br />

            <button onClick={handleSubmit}>Add Student</button>

            {result && (
                <div style={{ marginTop: 20 }}>
                    <pre>{JSON.stringify(result, null, 2)}</pre>
                </div>
            )}
        </div>
    );
}

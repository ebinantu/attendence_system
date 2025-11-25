import React, { useState } from "react";

export default function RecognizeTest() {
    const [image, setImage] = useState(null);
    const [result, setResult] = useState(null);

    const handleSubmit = async () => {
        if (!image) return alert("Upload an image first!");

        const formData = new FormData();
        formData.append("image", image);

        const res = await fetch("http://127.0.0.1:8000/api/recognize/", {
            method: "POST",
            body: formData,
        });

        const data = await res.json();
        setResult(data);
    };

    return (
        <div style={{ padding: 20 }}>
            <h2>Face Recognition Test</h2>

            <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}
            />
            <br /><br />

            <button onClick={handleSubmit}>Recognize</button>

            {result && (
                <div style={{ marginTop: 20 }}>
                    <pre>{JSON.stringify(result, null, 2)}</pre>
                </div>
            )}
        </div>
    );
}

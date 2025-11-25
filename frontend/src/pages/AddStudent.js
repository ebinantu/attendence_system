import React, { useState } from "react";
import axios from "axios";

function AddStudent() {
    const [name, setName] = useState("");
    const [roll, setRoll] = useState("");
    const [image, setImage] = useState(null);
    const [message, setMessage] = useState("");

    const submitForm = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append("name", name);
        formData.append("reg_no", roll);   // FIXED
        formData.append("image", image);

        try {
            await axios.post("http://127.0.0.1:8000/api/students/add/", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            setMessage("Student added successfully");
        } catch (err) {
            console.log(err);
            setMessage("Error adding student");
        }
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>Add Student</h2>

            <form onSubmit={submitForm}>
                <input
                    type="text"
                    placeholder="Student Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                /><br /><br />

                <input
                    type="text"
                    placeholder="Register Number"
                    value={roll}
                    onChange={(e) => setRoll(e.target.value)}
                    required
                /><br /><br />

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                    required
                /><br /><br />

                <button type="submit">Add Student</button>
            </form>

            <p>{message}</p>
        </div>
    );
}

export default AddStudent;

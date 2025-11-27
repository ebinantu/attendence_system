// src/pages/StudentList.js
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function StudentList() {
    const [students, setStudents] = useState([]);
    const nav = useNavigate();

    const loadStudents = async () => {
        try {
            const res = await api.get("/students/");
            setStudents(res.data);
        } catch (err) {
            console.error(err);
            setStudents([]);
        }
    };

    useEffect(() => { loadStudents(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this student?")) return;
        try {
            await api.delete(`/students/${id}/delete/`);
            loadStudents();
        } catch (err) {
            alert("Delete failed");
        }
    };

    return (
        <div>
            <h2>Students</h2>
            <table border="1" cellPadding="8" style={{ background: "white" }}>
                <thead><tr><th>ID</th><th>Name</th><th>Reg No</th><th>Photo</th><th>Actions</th></tr></thead>
                <tbody>
                    {students.map(s => (
                        <tr key={s.id}>
                            <td>{s.id}</td>
                            <td>{s.name}</td>
                            <td>{s.reg_no}</td>
                            <td>
                                {s.image ? <img src={`http://127.0.0.1:8000${s.image}`} alt={s.name} width="60" /> : "No Image"}
                            </td>
                            <td>
                                <button onClick={() => nav(`/students/${s.id}`)}>View</button>{" "}
                                <button onClick={() => nav(`/students/${s.id}/edit`)}>Edit</button>{" "}
                                <button onClick={() => handleDelete(s.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

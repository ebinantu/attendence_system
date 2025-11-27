// src/pages/EditStudent.js
import React, { useEffect, useState } from "react";
import api from "../api";
import { useParams, useNavigate } from "react-router-dom";

export default function EditStudent() {
    const { id } = useParams();
    const nav = useNavigate();
    const [name, setName] = useState("");
    const [regNo, setRegNo] = useState("");
    const [image, setImage] = useState(null);
    const [msg, setMsg] = useState("");

    useEffect(() => {
        api.get(`/students/`).then(res => {
            const s = res.data.find(x => x.id === Number(id));
            if (s) { setName(s.name); setRegNo(s.reg_no); }
        }).catch(() => { });
    }, [id]);

    const submit = async (e) => {
        e.preventDefault();
        try {
            const fd = new FormData();
            fd.append("name", name);
            fd.append("reg_no", regNo);
            if (image) fd.append("image", image);
            await api.put(`/students/${id}/update/`, fd, { headers: { "Content-Type": "multipart/form-data" } });
            setMsg("Updated");
            nav("/students");
        } catch (err) {
            setMsg("Update failed");
        }
    };

    return (
        <div>
            <h2>Edit Student</h2>
            <form onSubmit={submit}>
                <input value={name} onChange={e => setName(e.target.value)} /><br /><br />
                <input value={regNo} onChange={e => setRegNo(e.target.value)} /><br /><br />
                <input type="file" onChange={e => setImage(e.target.files[0])} /><br /><br />
                <button>Save</button>
            </form>
            <p>{msg}</p>
        </div>
    );
}

// src/pages/StudentProfile.js
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";

export default function StudentProfile() {
    const { id } = useParams();
    const [s, setS] = useState(null);

    useEffect(() => {
        api.get("/students/").then(res => {
            const stu = res.data.find(x => x.id === Number(id));
            setS(stu || null);
        });
    }, [id]);

    if (!s) return <div>Loading...</div>;
    return (
        <div>
            <h2>{s.name}</h2>
            {s.image && <img src={`http://127.0.0.1:8000${s.image}`} alt={s.name} width="200" />}
            <p><b>Reg No:</b> {s.reg_no}</p>
        </div>
    );
}

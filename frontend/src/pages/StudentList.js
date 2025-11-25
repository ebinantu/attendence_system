import React, { useEffect, useState } from "react";
import axios from "axios";

function StudentList() {
    const [students, setStudents] = useState([]);

    useEffect(() => {
        loadStudents();
    }, []);

    const loadStudents = async () => {
        const res = await axios.get("http://127.0.0.1:8000/api/students/");
        setStudents(res.data);
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>All Students</h2>
            <table border="1" cellPadding="10">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Roll Number</th>
                        <th>Photo</th>
                    </tr>
                </thead>

                <tbody>
                    {students.map((s) => (
                        <tr key={s.id}>
                            <td>{s.id}</td>
                            <td>{s.name}</td>
                            <td>{s.reg_no}</td>
                            <td>
                                <img
                                    src={`http://127.0.0.1:8000${s.image}`}
                                    width="60"
                                    alt=""
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default StudentList;

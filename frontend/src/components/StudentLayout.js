import React from "react";
import StudentNavbar from "./StudentNavbar";
import StudentSidebar from "./StudentSidebar";

export default function StudentLayout({ children }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <StudentNavbar />
            <div style={{ display: "flex", flex: 1 }}>
                <StudentSidebar />
                <main style={{
                    flex: 1,
                    backgroundColor: "#f5f5f5",
                    overflow: "auto"
                }}>
                    {children}
                </main>
            </div>
        </div>
    );
}

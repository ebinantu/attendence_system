// src/components/Layout.js
import React from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function Layout({ children }) {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar />
            <div style={{ flex: 1, background: "#f7f7f7" }}>
                <Navbar />
                <main style={{ padding: 20 }}>{children}</main>
            </div>
        </div>
    );
}

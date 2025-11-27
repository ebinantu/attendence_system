// src/api.js
import axios from "axios";

// change baseURL if your backend runs elsewhere
const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
});

export default api;

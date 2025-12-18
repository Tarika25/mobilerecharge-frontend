import axios from "axios";

const api = axios.create({
  baseURL: "https://backend-g2ar.onrender.com:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export default api;

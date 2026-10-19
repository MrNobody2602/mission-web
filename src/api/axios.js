import axios from "axios";

const api = axios.create({
  // http://127.0.0.1:8000/api http://192.168.254.189:8000 http://10.235.252.118:5173
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export default api;

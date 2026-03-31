// apis.js
import axios from "axios";

const api = axios.create({
  withCredentials: true, // 🔥 VERY IMPORTANT
});

export default api;

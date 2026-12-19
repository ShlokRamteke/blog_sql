import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_URL || "https://blog-sql-backend.onrender.com/api/";

const instance = axios.create({
  baseURL,
});

export default instance;

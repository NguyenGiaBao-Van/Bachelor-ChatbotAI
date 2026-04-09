import axios from "axios";
import { LOGIN_URL } from "../components/helpers/endpoints";

//create default URL
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

//configuration sends a token along with the new request.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//configuration deletes localStorage when the token expires
axiosClient.interceptors.response.use(
  (response) => response, 
  (error) => {
    
    const requestURL = error.config?.url;

    if (error.response?.status === 401) // token expires or invalid
    {
      if (requestURL === LOGIN_URL) {
        return Promise.reject(error);
      }

      localStorage.removeItem("token");
      localStorage.removeItem("username");
      localStorage.removeItem("role");

      //redirect to login
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
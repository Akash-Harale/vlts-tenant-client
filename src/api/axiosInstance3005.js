import axios from "axios";
import { tokenService } from "../services/token.services";
{/*let baseURL;
// decide dynamically
if (window.location.port === "5173") {
  baseURL = "http://localhost:3005";
} else {
  baseURL = "http://localhost:3006";
}*/}
// Create instance
// const api = axios.create({
//   baseURL: "http://localhost:5000",
//  //baseURL,
//   withCredentials: true,
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

const api = axios.create({
  baseURL: "",  // Vite proxy use karega
  withCredentials: true,  // ✅ false karo
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config) => {
    const token = tokenService.getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    //console.log("Request Sent:", config);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
{/*api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});*/}
// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => {
    //console.log("Response Received:", response);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Example: Handle 401 Unauthorized (Token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
         const refreshToken = tokenService.getRefreshToken();
        // Refresh token call
        const res = await axios.post(
          "api/v1/auth/tenant/refresh",
          { refreshToken },
          { withCredentials: true }
        );

        const newAccessToken = res.data.accessToken;
        tokenService.setTokens(
                  newAccessToken,
                  response.data.refreshToken
                );

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);

      } catch (err) {
       // console.log("Refresh failed");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
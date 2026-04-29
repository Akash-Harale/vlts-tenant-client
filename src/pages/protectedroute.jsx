// ProtectedRoute.js
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const isLoggedIn = localStorage.getItem("accessToken");
// if (!token) return <Navigate to="/" />;
 return isLoggedIn ? children : <Navigate to="/" />;
  //return children;
};

export default ProtectedRoute;
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import api from "../api/axiosInstance";
import { tokenService } from "../services/token.services";
import { toast, Bounce } from "react-toastify";
export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const validate = () => {
    const newErrors = {};

    // Email validation
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid";
    }

    // Password validation
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    // console.log(Object.keys(newErrors).length)
    return Object.keys(newErrors).length === 0;
  };

 {/*} const fakeLogin = (email, password) =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === "admin@test.com" && password === "123456") {
          resolve({ token: "fake-jwt-token" });
          navigate('/dashboard')
        } else {
          reject("Invalid login Credential!");
        }
      }, 500);
    });*/}
  const loginUser = async (data) => {
    try {
      const response = await api.post("api/auth/tenant/login", data);

      //console.log(response);

      if (response?.status === 200 && response?.data?.accessToken) {
        const { accessToken, refreshToken } = response.data;
        tokenService.setTokens(accessToken, refreshToken);
        // localStorage.setItem("token", response.data.accessToken);

        toast.success("Login successfully!", {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
          transition: Bounce,
        });
        return response.data;
      } else {
        toast.error("Login Failed!", {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
          transition: Bounce,
        });

        return null;
      }

    } catch (error) {
      console.error("Login Error:", error);

      toast.error(
        error?.response?.data?.message || "Login Failed!",
        {
          position: "top-right",
          autoClose: 5000,
          theme: "colored",
          transition: Bounce,
        }
      );

      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const data = await loginUser({
        email,
        password
      });
      navigate('/dashboard')
     // alert("Login successful!");
    } catch (err) {
      alert(err);
    }
  };

  return (
    <>
      <div>
        <img
          src={logo}
          alt="Logo"
          className="w-100 h-12 object-contain"
        />
      </div>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900 flex items-center justify-center px-4 py-8">
        <div className="bg-gray-900 text-white p-8 rounded-2xl shadow-lg w-full max-w-md">
          <h2 className="text-2xl font-bold text-center mb-6">Login</h2>

          <form className="space-y-4" onSubmit={handleSubmit}>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <div class="relative"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg><input class="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500" required placeholder="Enter your email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <div class="relative"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                <input class="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-12 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500" required type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg></button></div>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            {/* Remember + Forgot *
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-blue-500" />
              Remember me
            </label>
            <a href="#" className="text-blue-400 hover:underline">
              Forgot password?
            </a>
          </div>
         /}
          {/* Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Sign In
            </button>
          </form>

          {/* Footer 
          <p className="text-sm text-center mt-4 text-gray-400">
            Don’t have an account?{" "}
            <a href="#" className="text-blue-400 hover:underline">
              Sign up
            </a>
          </p>*/}
        </div>
      </div>
    </>
  );
}
// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import logo from "../assets/logo.png";
// import api from "../api/axiosInstance";
// import { tokenService } from "../services/token.services";
// import { toast, Bounce } from "react-toastify";
// export default function Login() {
//   const navigate = useNavigate();
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [errors, setErrors] = useState({});
//   const [showPassword, setShowPassword] = useState(false);
//   const validate = () => {
//     const newErrors = {};

//     // Email validation
//     if (!email) {
//       newErrors.email = "Email is required";
//     } else if (!/\S+@\S+\.\S+/.test(email)) {
//       newErrors.email = "Email is invalid";
//     }

//     // Password validation
//     if (!password) {
//       newErrors.password = "Password is required";
//     } else if (password.length < 6) {
//       newErrors.password = "Password must be at least 6 characters";
//     }

//     setErrors(newErrors);
//     // console.log(Object.keys(newErrors).length)
//     return Object.keys(newErrors).length === 0;
//   };

//  {/*} const fakeLogin = (email, password) =>
//     new Promise((resolve, reject) => {
//       setTimeout(() => {
//         if (email === "admin@test.com" && password === "123456") {
//           resolve({ token: "fake-jwt-token" });
//           navigate('/dashboard')
//         } else {
//           reject("Invalid login Credential!");
//         }
//       }, 500);
//     });*/}
//   const loginUser = async (data) => {
//     try {
//       const response = await api.post("/api/auth/tenant/login", data);

//       //console.log(response);

//       if (response?.status === 200 && response?.data?.accessToken) {
//         const { accessToken, refreshToken } = response.data;
//         tokenService.setTokens(accessToken, refreshToken);
//         // localStorage.setItem("token", response.data.accessToken);

//         toast.success("Login successfully!", {
//           position: "top-right",
//           autoClose: 5000,
//           theme: "colored",
//           transition: Bounce,
//         });
//         return response.data;
//       } else {
//         toast.error("Login Failed!", {
//           position: "top-right",
//           autoClose: 5000,
//           theme: "colored",
//           transition: Bounce,
//         });

//         return null;
//       }

//     } catch (error) {
//       console.error("Login Error:", error);

//       toast.error(
//         error?.response?.data?.message || "Login Failed!",
//         {
//           position: "top-right",
//           autoClose: 5000,
//           theme: "colored",
//           transition: Bounce,
//         }
//       );

//       return null;
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validate()) return;
//     try {
//       const data = await loginUser({
//         email,
//         password
//       });
//       navigate('/dashboard')
//      // alert("Login successful!");
//     } catch (err) {
//       alert(err);
//     }
//   };

//   return (
//     <>
//       <div>
//         <img
//           src={logo}
//           alt="Logo"
//           className="w-100 h-12 object-contain"
//         />
//       </div>
//       <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900 flex items-center justify-center px-4 py-8">
//         <div className="bg-gray-900 text-white p-8 rounded-2xl shadow-lg w-full max-w-md">
//           <h2 className="text-2xl font-bold text-center mb-6">Login</h2>

//           <form className="space-y-4" onSubmit={handleSubmit}>

//             {/* Email */}
//             <div>
//               <label className="block text-sm font-medium mb-1">Email</label>
//               <div class="relative"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg><input class="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500" required placeholder="Enter your email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
//               {errors.email && (
//                 <p className="text-red-500 text-sm mt-1">{errors.email}</p>
//               )}
//             </div>

//             {/* Password */}
//             <div>
//               <label className="block text-sm font-medium mb-1">Password</label>
//               <div class="relative"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
//                 <input class="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-12 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-cyan-500" required type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
//                 <button type="button" onClick={() => setShowPassword(!showPassword)} class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg></button></div>

//               {errors.password && (
//                 <p className="text-red-500 text-sm mt-1">{errors.password}</p>
//               )}
//             </div>

//             {/* Remember + Forgot *
//           <div className="flex items-center justify-between text-sm">
//             <label className="flex items-center gap-2">
//               <input type="checkbox" className="accent-blue-500" />
//               Remember me
//             </label>
//             <a href="#" className="text-blue-400 hover:underline">
//               Forgot password?
//             </a>
//           </div>
//          /}
//           {/* Button */}
//             <button
//               type="submit"
//               className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
//             >
//               Sign In
//             </button>
//           </form>

//           {/* Footer 
//           <p className="text-sm text-center mt-4 text-gray-400">
//             Don’t have an account?{" "}
//             <a href="#" className="text-blue-400 hover:underline">
//               Sign up
//             </a>
//           </p>*/}
//         </div>
//       </div>
//     </>
//   );
// }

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
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const loginUser = async (data) => {
    try {
      const response = await api.post("/api/auth/tenant/login", data);
      if (response?.status === 200 && response?.data?.accessToken) {
        const { accessToken, refreshToken } = response.data;
        tokenService.setTokens(accessToken, refreshToken);
        toast.success("Login successfully!", {
          position: "top-right", autoClose: 5000, theme: "colored", transition: Bounce,
        });
        return response.data;
      } else {
        toast.error("Login Failed!", {
          position: "top-right", autoClose: 5000, theme: "colored", transition: Bounce,
        });
        return null;
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Login Failed!", {
        position: "top-right", autoClose: 5000, theme: "colored", transition: Bounce,
      });
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await loginUser({ email, password });
      if (data) navigate("/dashboard");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Segoe UI', sans-serif" }}>

      {/* ── Left Panel (decorative) ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: "linear-gradient(145deg, #0f172a 0%, #1e3a5f 50%, #0c4a6e 100%)" }}
      >
        {/* Animated circles background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[
            { size: 300, top: "-80px", left: "-80px", opacity: 0.06 },
            { size: 200, top: "40%", right: "-60px", opacity: 0.08 },
            { size: 150, bottom: "10%", left: "20%", opacity: 0.05 },
            { size: 100, top: "20%", left: "60%", opacity: 0.07 },
          ].map((c, i) => (
            <div key={i} className="absolute rounded-full border border-cyan-400"
              style={{
                width: c.size, height: c.size,
                top: c.top, left: c.left, right: c.right, bottom: c.bottom,
                opacity: c.opacity,
              }} />
          ))}
          {/* Dashed route lines */}
          <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
            <path d="M50,100 Q200,50 300,200 T550,400" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="10,6" />
            <path d="M0,400 Q150,300 300,450 T600,600" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="8,5" />
            {[[80, 180], [290, 200], [520, 395], [100, 420], [295, 450], [590, 600]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="5" fill="#38bdf8" opacity="0.8" />
            ))}
          </svg>
        </div>

        {/* Logo top */}
        <div className="relative z-10">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-3 inline-flex items-center gap-3 border border-white/10">
            <img src={logo} alt="Logo" className="h-9 object-contain" />
          </div>
        </div>

        {/* Center content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-12">
          {/* GPS pulse animation */}
          <div className="mb-10 relative w-28 h-28">
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-ping" style={{ animationDuration: "2s" }} />
            <div className="absolute inset-3 rounded-full border-2 border-cyan-400/30 animate-ping" style={{ animationDuration: "2s", animationDelay: "0.4s" }} />
            <div className="absolute inset-6 rounded-full border-2 border-cyan-400/50 animate-ping" style={{ animationDuration: "2s", animationDelay: "0.8s" }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-400/40">
                <span className="text-3xl">📡</span>
              </div>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Real-Time Fleet<br />
            <span className="text-cyan-400">Intelligence</span>
          </h1>
          <p className="text-slate-400 text-base leading-relaxed max-w-sm">
            Monitor, manage and optimize your entire GPS fleet from a single powerful dashboard.
          </p>

          {/* Feature list */}
          <div className="mt-8 space-y-3">
            {[
              { icon: "🗺️", text: "Live GPS vehicle tracking" },
              { icon: "📊", text: "Real-time analytics & reports" },
              { icon: "🔧", text: "Device installation management" },
              { icon: "🏢", text: "Multi-client tenant control" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-sm flex-shrink-0">
                  {f.icon}
                </div>
                <span className="text-slate-300 text-sm">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom tag */}
        <div className="relative z-10">
          <p className="text-slate-500 text-xs">© 2026 GPS Track Pro · v2.0 · All rights reserved</p>
        </div>
      </div>

      {/* ── Right Panel (Login Form) ── */}
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 px-6 py-10 relative">

        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <img src={logo} alt="Logo" className="h-10 object-contain" />
        </div>

        {/* Card */}
        <div className="w-full max-w-md">

          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 bg-cyan-50 border border-cyan-200 text-cyan-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse inline-block"></span>
              Secure Admin Portal
            </div>
            <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
            <p className="text-gray-500 text-sm mt-1.5">Sign in to your GPS Track Pro account</p>
          </div>

          {/* Form card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <form className="space-y-5" onSubmit={handleSubmit} autoComplete="off">

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                    </svg>
                  </span>
                  <input
                    type="email" required
                    placeholder="admin@company.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: "" }); }}
                    className={`w-full pl-11 pr-4 py-3.5 border rounded-xl text-sm text-gray-800
                      focus:outline-none focus:ring-2 transition bg-gray-50
                      ${errors.email
                        ? "border-red-400 focus:ring-red-200 bg-red-50"
                        : "border-gray-200 focus:ring-cyan-300 focus:border-cyan-400 focus:bg-white"}`}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span>⚠</span> {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    type={showPassword ? "text" : "password"} required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: "" }); }}
                    className={`w-full pl-11 pr-12 py-3.5 border rounded-xl text-sm text-gray-800
                      focus:outline-none focus:ring-2 transition bg-gray-50
                      ${errors.password
                        ? "border-red-400 focus:ring-red-200 bg-red-50"
                        : "border-gray-200 focus:ring-cyan-300 focus:border-cyan-400 focus:bg-white"}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition">
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="2" y1="2" x2="22" y2="22" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                    <span>⚠</span> {errors.password}
                  </p>
                )}
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl text-sm font-semibold text-white transition-all duration-200
                  flex items-center justify-center gap-2 shadow-md hover:shadow-lg
                  disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5"
                style={{ background: loading ? "#64748b" : "linear-gradient(135deg, #0369a1 0%, #0891b2 100%)" }}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Security notice */}
          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>256-bit SSL encrypted · Secure login</span>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from "react";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axiosInstance";
import GpsDevices from "./gpsDevices";
import VehicleManagement from "./vehicleManagement";
import GPSAllocation from "./gpsAllocation";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";

// ── Mock chart data ───────────────────────────────────────
const monthlyData = [
    { month: "Jan", devices: 12, vehicles: 8, clients: 4 },
    { month: "Feb", devices: 18, vehicles: 14, clients: 6 },
    { month: "Mar", devices: 25, vehicles: 20, clients: 9 },
    { month: "Apr", devices: 22, vehicles: 17, clients: 11 },
    { month: "May", devices: 30, vehicles: 25, clients: 14 },
    { month: "Jun", devices: 35, vehicles: 28, clients: 16 },
    { month: "Jul", devices: 40, vehicles: 33, clients: 19 },
    { month: "Aug", devices: 38, vehicles: 30, clients: 21 },
    { month: "Sep", devices: 45, vehicles: 37, clients: 24 },
    { month: "Oct", devices: 50, vehicles: 42, clients: 27 },
    { month: "Nov", devices: 55, vehicles: 47, clients: 30 },
    { month: "Dec", devices: 60, vehicles: 52, clients: 33 },
];

const recentActivities = [
    { id: 1, type: "GPS Installed", vehicle: "MH12-AB-1234", tech: "Rahul Sharma", time: "2 hours ago", status: "success" },
    { id: 2, type: "Device Allocated", vehicle: "DL01-XY-5678", tech: "Amit Verma", time: "4 hours ago", status: "success" },
    { id: 3, type: "Mapping Updated", vehicle: "UP16-CD-9012", tech: "Priya Singh", time: "6 hours ago", status: "warning" },
    { id: 4, type: "New Client Added", vehicle: "KA05-EF-3456", tech: "Suresh Kumar", time: "1 day ago", status: "info" },
    { id: 5, type: "GPS Uninstalled", vehicle: "TN09-GH-7890", tech: "Neha Patel", time: "2 days ago", status: "danger" },
];

const deviceStatusData = [
    { name: "Active", value: 42, color: "#10b981" },
    { name: "Idle", value: 15, color: "#f59e0b" },
    { name: "Offline", value: 8, color: "#ef4444" },
    { name: "Maintenance", value: 5, color: "#6366f1" },
];

// ════════════════════════════════════════════════════════
//  HELPER COMPONENTS
// ════════════════════════════════════════════════════════

const ViewIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
);

const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 6h18" /><path d="M8 6v14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" />
        <path d="M10 11v6" /><path d="M14 11v6" />
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
);

const StatusBadge = ({ status }) => {
    const map = {
        success: "bg-emerald-100 text-emerald-700",
        warning: "bg-amber-100 text-amber-700",
        info: "bg-blue-100 text-blue-700",
        danger: "bg-red-100 text-red-700",
    };
    const labels = { success: "✓ Done", warning: "⚠ Updated", info: "ℹ Added", danger: "✕ Removed" };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[status]}`}>
            {labels[status]}
        </span>
    );
};

const FormInput = ({ label, value, onChange, placeholder, type = "text", disabled = false }) => (
    <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
        <input
            autoComplete="off"
            type={type}
            required
            disabled={disabled}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400
                ${disabled ? "bg-gray-100 cursor-not-allowed text-gray-500" : "bg-white"}`}
        />
    </div>
);

const FormSelect = ({ label, value, onChange, children }) => (
    <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
        <select
            required
            value={value}
            onChange={onChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
        >
            {children}
        </select>
    </div>
);

const preventEnterSubmit = (e) => {
    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
    }
};

// ════════════════════════════════════════════════════════
//  MAIN DASHBOARD COMPONENT
// ════════════════════════════════════════════════════════
export default function Dashboard() {
    const [managementOpen, setManagementOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [showModal, setShowModal] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [showCards, setShowCards] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());
    const navigate = useNavigate();

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // ── User states ──────────────────────────────────────────
    const emptyUser = { name: "", email: "", mobile_number: "", designation: "", password: "", roleName: "" };
    const [userData, setUserData] = useState({ ...emptyUser });
    const [showUserData, setShowUserData] = useState([]);
    const [roles, setRoles] = useState([]);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // ── Client states ────────────────────────────────────────
    const emptyClient = {
        contact_name: "", gst_number: "", cin_number: "", address1: "", address2: "",
        city: "", district: "", state: "", pincode: "", mobile_number: "",
        whatsapp_number: "", email_id: "", entity_name: "",
        admin_email: "", admin_mobile_number: "", password: "",
    };
    const [clientData, setClientData] = useState({ ...emptyClient });
    const [showClientData, setShowClientData] = useState([]);

    // ── GPS Vehicle Mapping states ───────────────────────────
    const emptyMapping = {
        gps_device_id: "", vehicle_id: "", technician_id: "",
        installation_date: "", installation_notes: "",
    };
    const [mappingData, setMappingData] = useState({ ...emptyMapping });
    const [showMappingData, setShowMappingData] = useState([]);
    const [gpsDevices, setGpsDevices] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [technicians, setTechnicians] = useState([]);

    // ── Shared edit state ────────────────────────────────────
    const [editId, setEditId] = useState(null);
    const [isEdit, setIsEdit] = useState(false);

    // ── View Modal state ─────────────────────────────────────
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewData, setViewData] = useState(null);
    const [viewType, setViewType] = useState("");

    // ── Logged in user ───────────────────────────────────────
    const getLoggedInUser = () => {
        try {
            const token = localStorage.getItem("accessToken");
            if (!token) return { name: "User", email: "" };
            const payload = JSON.parse(atob(token.split(".")[1]));
            console.log("🔑 JWT Payload:", payload);
            const name =
                payload.employee_id?.name ||
                payload.user?.name ||
                payload.name ||
                payload.username ||
                payload.fullName ||
                "User";
            const email =
                payload.email ||
                payload.user?.email ||
                payload.employee_id?.email ||
                "";
            return { name, email };
        } catch (err) {
            console.error("Token decode error:", err);
            return { name: "User", email: "" };
        }
    };

    const [loggedInUser, setLoggedInUser] = useState({ name: "User", email: "" });

    useEffect(() => {
        setLoggedInUser(getLoggedInUser());
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        navigate("/");
    };

    const resetAll = () => {
        setIsEdit(false);
        setIsSubmitted(false);
        setEditId(null);
        setUserData({ ...emptyUser });
        setClientData({ ...emptyClient });
        setMappingData({ ...emptyMapping });
    };

    // ════════════════════════════════════════════════════════
    //  API CALLS
    // ════════════════════════════════════════════════════════
    const getTenantUser = async () => {
        try {
            const response = await api.get("/api/user");
            const users = response?.data?.users || response?.data?.data || response?.data;
            const arr = Array.isArray(users) ? users : [];
            setShowUserData(arr); setRoles(arr); setTechnicians(arr);
            return arr;
        } catch (error) {
            toast.error(error?.response?.data?.message || "Error Fetching User Data");
            return [];
        }
    };

    const getTenantClient = async () => {
        try {
            const response = await api.get("/api/clients");
            const clients = response?.data?.clients || response?.data?.data || response?.data;
            const arr = Array.isArray(clients) ? clients : [];
            setShowClientData(arr); return arr;
        } catch (error) {
            toast.error(error?.response?.data?.message || "Error Fetching Client Data");
            return [];
        }
    };

    const getGpsDevices = async () => {
        try {
            const response = await api.get("/api/gps-devices");
            const data = response?.data?.data || response?.data?.devices || response?.data;
            const arr = Array.isArray(data) ? data : [];
            setGpsDevices(arr); return arr;
        } catch (error) { console.error("GPS devices fetch error:", error); return []; }
    };

    const getVehicles = async () => {
        try {
            const response = await api.get("/api/vehicles");
            const data = response?.data?.data || response?.data?.vehicles || response?.data;
            const arr = Array.isArray(data) ? data : [];
            setVehicles(arr); return arr;
        } catch (error) { console.error("Vehicles fetch error:", error); return []; }
    };

    const getMappings = async () => {
        try {
            const response = await api.get("/api/assignments/gps-vehicle");
            const data = response?.data?.data || response?.data?.assignments || response?.data;
            const arr = Array.isArray(data) ? data : [];
            setShowMappingData(arr); return arr;
        } catch (error) {
            toast.error(error?.response?.data?.message || "Error Fetching Mappings");
            return [];
        }
    };

    useEffect(() => {
        getTenantUser(); getTenantClient(); getGpsDevices(); getVehicles(); getMappings();
    }, []);

    // ════════════════════════════════════════════════════════
    //  USER CRUD
    // ════════════════════════════════════════════════════════
    const handleUserSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: userData.name, email: userData.email,
                mobile_number: userData.mobile_number, designation: userData.designation,
                password: userData.password, roleName: userData.roleName,
            };
            const response = isEdit
                ? await api.put(`/api/user/${editId}`, payload)
                : await api.post("/api/user", payload);
            if (response?.status === 200 || response?.status === 201) {
                toast.success(isEdit ? "User updated!" : "User created!");
                await getTenantUser(); setShowModal(false); resetAll();
            }
        } catch (error) { toast.error(error?.response?.data?.message || "Submission failed!"); }
    };

    const handleViewUser = (user) => {
        setViewData(user);
        setViewType("user");
        setShowViewModal(true);
    };

    const handleEditUser = (user) => {
        setUserData({
            name: user.employee_id?.name || "", email: user.email || "",
            mobile_number: user.employee_id?.mobile_number || "",
            designation: user.employee_id?.designation || "",
            roleName: user.role?.name || "", password: "",
        });
        setEditId(user._id); setIsEdit(true); setIsSubmitted(true); setShowModal(true);
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            const res = await api.delete(`/api/user/${id}`);
            setShowUserData((prev) => prev.filter((u) => u._id !== id));
            toast.success(res.data.message || "User deleted successfully!");
        } catch { toast.error("Delete failed!"); }
    };

    // ════════════════════════════════════════════════════════
    //  CLIENT CRUD
    // ════════════════════════════════════════════════════════
    const handleClientSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = isEdit
                ? await api.put(`/api/clients/${editId}`, clientData)
                : await api.post("/api/clients", clientData);
            if (response?.status === 200 || response?.status === 201) {
                toast.success(isEdit ? "Client updated!" : "Client created!");
                await getTenantClient(); setShowModal(false); resetAll();
            }
        } catch (error) { toast.error(error?.response?.data?.message || "Submission failed!"); }
    };

    const handleViewClient = (client) => {
        setViewData(client);
        setViewType("client");
        setShowViewModal(true);
    };

    const handleEditClient = (client) => {
        setClientData({
            contact_name: client?.contact_name || "", gst_number: client?.gst_number || "",
            cin_number: client?.cin_number || "", address1: client?.address1 || "",
            address2: client?.address2 || "", city: client?.city || "",
            district: client?.district || "", state: client?.state || "",
            pincode: client?.pincode || "", mobile_number: client?.mobile_number || "",
            whatsapp_number: client?.whatsapp_number || "", email_id: client?.email_id || "",
            entity_name: client?.entity_name || "", admin_email: client?.admin_email || "",
            admin_mobile_number: client?.admin_mobile_number || "", password: "",
        });
        setEditId(client.id || client._id); setIsEdit(true); setShowModal(true);
    };

    const handleDeleteClient = async (id) => {
        if (!window.confirm("Are you sure you want to delete this client?")) return;
        try {
            const res = await api.delete(`/api/clients/${id}`);
            setShowClientData((prev) => prev.filter((c) => c._id !== id));
            toast.success(res.data.message || "Client deleted successfully!");
        } catch { toast.error("Delete failed!"); }
    };

    // ════════════════════════════════════════════════════════
    //  GPS VEHICLE MAPPING CRUD
    // ════════════════════════════════════════════════════════
    const handleMappingSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                gps_device_id: mappingData.gps_device_id,
                vehicle_id: mappingData.vehicle_id,
                technician_id: mappingData.technician_id,
                installation_date: mappingData.installation_date
                    ? new Date(mappingData.installation_date).toISOString() : "",
                installation_notes: mappingData.installation_notes,
            };
            const response = isEdit
                ? await api.put(`/api/assignments/gps-vehicle/${editId}`, payload)
                : await api.post("/api/assignments/gps-vehicle", payload);
            if (response?.status === 200 || response?.status === 201) {
                toast.success(isEdit ? "Mapping updated!" : "Mapping created!");
                await getMappings(); setShowModal(false); resetAll();
            }
        } catch (error) { toast.error(error?.response?.data?.message || "Submission failed!"); }
    };

    const handleViewMapping = (mapping) => {
        setViewData(mapping);
        setViewType("mapping");
        setShowViewModal(true);
    };

    const handleEditMapping = (mapping) => {
        setMappingData({
            gps_device_id: mapping?.gps_device_id?._id || mapping?.gps_device_id || "",
            vehicle_id: mapping?.vehicle_id?._id || mapping?.vehicle_id || "",
            technician_id: mapping?.technician_id?._id || mapping?.technician_id || "",
            installation_date: mapping?.installation_date ? mapping.installation_date.substring(0, 10) : "",
            installation_notes: mapping?.installation_notes || "",
        });
        setEditId(mapping._id); setIsEdit(true); setShowModal(true);
    };

    const handleDeleteMapping = async (id) => {
        if (!window.confirm("Are you sure you want to delete this mapping?")) return;
        try {
            const res = await api.delete(`/api/assignments/gps-vehicle/${id}`);
            setShowMappingData((prev) => prev.filter((m) => m._id !== id));
            toast.success(res?.data?.message || "Mapping deleted!");
        } catch { toast.error("Delete failed!"); }
    };

    const getGpsLabel = (id) => {
        const d = gpsDevices.find((g) => g._id === (id?._id || id));
        return d?.device_id || d?.imei || d?.name || "—";
    };
    const getVehicleLabel = (id) => {
        const v = vehicles.find((v) => v._id === (id?._id || id));
        return v?.vehicle_number || v?.registration_number || v?.name || "—";
    };
    const getTechLabel = (id) => {
        const t = technicians.find((t) => t._id === (id?._id || id));
        return t?.employee_id?.name || t?.name || "—";
    };

    // ════════════════════════════════════════════════════════
    //  RENDER
    // ════════════════════════════════════════════════════════
    return (
        <div className="flex h-screen bg-slate-100 overflow-hidden">

            {sidebarOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)} />
            )}

            {/* ══════════ SIDEBAR ══════════ */}
            <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64
                text-gray-200 flex flex-col transform transition-transform duration-300
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
                style={{ background: "linear-gradient(180deg,#0f172a 0%,#1e293b 100%)" }}>

                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-white">
                    <img src={logo} alt="Logo" className="h-10 object-contain" />
                    <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>✕</button>
                </div>

                <div className="px-5 py-4 border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow">
                            {loggedInUser.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-white leading-tight">{loggedInUser.name}</p>
                            <p className="text-xs text-slate-400 truncate max-w-[140px]">{loggedInUser.email}</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                    <button onClick={() => setActiveTab("dashboard")}
                        className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm transition font-medium
                            ${activeTab === "dashboard" ? "bg-blue-600 text-white shadow-md" : "hover:bg-slate-700 hover:text-white text-slate-300"}`}>
                        <span>📊</span> Dashboard
                    </button>

                    <div>
                        <button onClick={() => setManagementOpen(!managementOpen)}
                            className="flex items-center justify-between w-full px-4 py-2.5 rounded-lg hover:bg-slate-700 transition text-sm text-slate-300 font-medium">
                            <div className="flex items-center gap-3"><span>⚙️</span> Management</div>
                            <span className="text-xs transition-transform" style={{ transform: managementOpen ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                        </button>

                        {managementOpen && (
                            <div className="ml-3 mt-1 space-y-1 border-l border-slate-600 pl-3">
                                {[
                                    { key: "users", icon: "👤", label: "Users" },
                                    { key: "clients", icon: "🏢", label: "Clients" },
                                    { key: "gpsdevices", icon: "📡", label: "GPS Devices" },
                                    { key: "gpsallocation", icon: "📍", label: "GPS Allocation" },
                                    { key: "vehiclemanagement", icon: "🚗", label: "Vehicles" },
                                    { key: "gpsvehiclemapping", icon: "🗺️", label: "GPS Vehicle Mapping" },
                                ].map(({ key, icon, label }) => (
                                    <button key={key} onClick={() => setActiveTab(key)}
                                        className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm transition
                                            ${activeTab === key ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-700 hover:text-white"}`}>
                                        {icon} {label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </nav>

                <div className="px-5 py-3 border-t border-slate-700 text-xs text-slate-500">
                    © 2026 GPS Track Pro · v2.0
                </div>
            </aside>

            {/* ══════════ MAIN ══════════ */}
            <main className="flex-1 flex flex-col overflow-hidden">

                {/* Top bar */}
                <div className="flex items-center gap-3 px-4 md:px-8 py-4 bg-white border-b border-gray-200 shadow-sm">
                    <button className="md:hidden text-gray-600" onClick={() => setSidebarOpen(true)}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </button>

                    <div className="flex-1">
                        <h1 className="text-lg font-bold text-gray-800">
                            {activeTab === "dashboard" && "📊 Dashboard Overview"}
                            {activeTab === "users" && "👤 User Management"}
                            {activeTab === "clients" && "🏢 Client Management"}
                            {activeTab === "gpsdevices" && "📡 GPS Devices"}
                            {activeTab === "gpsallocation" && "📍 GPS Allocation"}
                            {activeTab === "vehiclemanagement" && "🚗 Vehicle Management"}
                            {activeTab === "gpsvehiclemapping" && "🗺️ GPS Vehicle Mapping"}
                        </h1>
                        {activeTab === "dashboard" && (
                            <p className="text-xs text-gray-400 mt-0.5">
                                {currentTime.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                                {" · "}
                                {currentTime.toLocaleTimeString("en-IN")}
                            </p>
                        )}
                    </div>

                    {["users", "clients", "gpsvehiclemapping"].includes(activeTab) && (
                        <button
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-sm"
                            onClick={() => { resetAll(); setShowModal(true); }}>
                            + Add {activeTab === "users" ? "User" : activeTab === "clients" ? "Client" : "Mapping"}
                        </button>
                    )}

                    <div className="relative">
                        <button onClick={() => setOpen(!open)}
                            className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center hover:opacity-90 transition shadow-md font-bold text-sm">
                            {loggedInUser.name?.charAt(0)?.toUpperCase() || "U"}
                        </button>
                        {open && (
                            <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl p-4 z-20">
                                <p className="font-semibold text-gray-800 text-sm">{loggedInUser.name}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{loggedInUser.email}</p>
                                <hr className="my-3" />
                                <button onClick={handleLogout}
                                    className="w-full text-left px-3 py-2 rounded-lg border border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-sm text-gray-700 transition">
                                    🚪 Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Scrollable content */}
                <div className="flex-1 overflow-auto p-4 md:p-6">

                    {/* ══════════════════════════════════════════
                        DASHBOARD TAB
                    ══════════════════════════════════════════ */}
                    {activeTab === "dashboard" && (
                        <div className="space-y-6">

                            {/* Hero banner */}
                            <div className="relative rounded-2xl overflow-hidden shadow-lg"
                                style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f172a 50%, #1e40af 100%)", minHeight: "160px" }}>
                                <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 800 200" preserveAspectRatio="xMidYMid slice">
                                    <circle cx="100" cy="60" r="40" fill="none" stroke="white" strokeWidth="1" />
                                    <circle cx="300" cy="80" r="30" fill="none" stroke="white" strokeWidth="1" />
                                    <circle cx="500" cy="50" r="50" fill="none" stroke="white" strokeWidth="1" />
                                    <circle cx="700" cy="90" r="35" fill="none" stroke="white" strokeWidth="1" />
                                    <line x1="100" y1="60" x2="300" y2="80" stroke="white" strokeWidth="0.8" strokeDasharray="6,4" />
                                    <line x1="300" y1="80" x2="500" y2="50" stroke="white" strokeWidth="0.8" strokeDasharray="6,4" />
                                    <line x1="500" y1="50" x2="700" y2="90" stroke="white" strokeWidth="0.8" strokeDasharray="6,4" />
                                    {[100, 300, 500, 700].map((x, i) => (
                                        <circle key={i} cx={x} cy={[60, 80, 50, 90][i]} r="5" fill="#60a5fa" />
                                    ))}
                                </svg>
                                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between px-8 py-7 gap-4">
                                    <div>
                                        <p className="text-blue-300 text-xs font-semibold uppercase tracking-widest mb-1">GPS Track Pro · Command Center</p>
                                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">
                                            Welcome back, {loggedInUser.name?.split(" ")[0] || "Admin"} 👋
                                        </h2>
                                        <p className="text-blue-200 text-sm max-w-md">
                                            Monitor your entire GPS fleet in real-time. {showMappingData.length || 0} active mappings, {showClientData.length || 0} clients, {vehicles.length || 0} vehicles tracked today.
                                        </p>
                                        <div className="flex items-center gap-2 mt-3">
                                            <span className="flex items-center gap-1.5 bg-white/10 text-green-300 text-xs px-3 py-1.5 rounded-full font-medium border border-white/20">
                                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse inline-block"></span>
                                                System Online
                                            </span>
                                            <span className="bg-white/10 text-blue-200 text-xs px-3 py-1.5 rounded-full font-medium border border-white/20">
                                                🛰️ Live Tracking Active
                                            </span>
                                        </div>
                                    </div>
                                    <div className="hidden md:flex flex-col items-center gap-2">
                                        <div className="relative w-24 h-24">
                                            <div className="absolute inset-0 rounded-full border-2 border-blue-400/30 animate-ping"></div>
                                            <div className="absolute inset-2 rounded-full border-2 border-blue-400/50 animate-ping" style={{ animationDelay: "0.5s" }}></div>
                                            <div className="absolute inset-4 rounded-full border-2 border-blue-400/70"></div>
                                            <div className="absolute inset-0 flex items-center justify-center text-3xl">📡</div>
                                        </div>
                                        <p className="text-blue-300 text-xs font-medium">Live Signal</p>
                                    </div>
                                </div>
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <input type="text" placeholder="Search users, clients, vehicles..."
                                    value={search} onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm
                                        focus:ring-2 focus:ring-blue-400 outline-none text-sm" />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                            </div>

                            {/* KPI Cards */}
                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {[
                                    { label: "Total Tenants", value: 99, icon: "🏗️", trend: "+5%", light: "bg-purple-50", sub: "Active this month" },
                                    { label: "Clients", value: showClientData?.length || 0, icon: "🏢", trend: "+12%", light: "bg-blue-50", sub: "Registered clients" },
                                    { label: "GPS Devices", value: gpsDevices?.length || 0, icon: "📡", trend: "+8%", light: "bg-emerald-50", sub: "Devices deployed" },
                                    { label: "Users", value: showUserData?.length || 0, icon: "👤", trend: "+3%", light: "bg-amber-50", sub: "Platform users", onClick: () => setShowCards((p) => !p) },
                                ].map((card, i) => (
                                    <div key={i} onClick={card.onClick}
                                        className={`bg-white rounded-2xl shadow-sm p-5 border border-gray-100
                                            hover:shadow-md transition-all duration-200 hover:-translate-y-0.5
                                            ${card.onClick ? "cursor-pointer" : ""}`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <div className={`w-10 h-10 rounded-xl ${card.light} flex items-center justify-center text-xl`}>
                                                {card.icon}
                                            </div>
                                            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                {card.trend}
                                            </span>
                                        </div>
                                        <p className="text-3xl font-bold text-gray-900 mb-0.5">{card.value}</p>
                                        <p className="text-sm font-semibold text-gray-700">{card.label}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
                                    </div>
                                ))}
                            </div>

                            {/* User breakdown cards */}
                            {showCards && (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {[
                                        { label: "Platform Users", count: 10, icon: "🌐", color: "from-blue-500 to-blue-600" },
                                        { label: "Tenant Users", count: 30, icon: "🏗️", color: "from-green-500 to-green-600" },
                                        { label: "Client Users", count: 59, icon: "🤝", color: "from-orange-400 to-orange-500" },
                                    ].map((item, i) => (
                                        <div key={i} className={`bg-gradient-to-r ${item.color} text-white p-5 rounded-2xl shadow-md flex items-center justify-between`}>
                                            <div>
                                                <p className="text-sm opacity-80 font-medium">{item.label}</p>
                                                <p className="text-3xl font-bold mt-1">{item.count}</p>
                                            </div>
                                            <span className="text-4xl opacity-70">{item.icon}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Charts Row */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <div className="flex items-center justify-between mb-5">
                                        <div>
                                            <h3 className="text-base font-bold text-gray-800">Monthly Growth Overview</h3>
                                            <p className="text-xs text-gray-400 mt-0.5">Devices · Vehicles · Clients — Last 12 months</p>
                                        </div>
                                        <span className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium border border-blue-100">2025–2026</span>
                                    </div>
                                    <ResponsiveContainer width="100%" height={240}>
                                        <BarChart data={monthlyData} barGap={4} barCategoryGap="25%">
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: "12px" }} cursor={{ fill: "rgba(99,102,241,0.04)" }} />
                                            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} />
                                            <Bar dataKey="devices" name="GPS Devices" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="vehicles" name="Vehicles" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="clients" name="Clients" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="text-base font-bold text-gray-800 mb-1">Device Status</h3>
                                    <p className="text-xs text-gray-400 mb-5">Real-time device health</p>
                                    <div className="space-y-3">
                                        {deviceStatusData.map((item) => (
                                            <div key={item.name}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-gray-600 font-medium">{item.name}</span>
                                                    <span className="font-bold text-gray-800">{item.value}</span>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-2.5">
                                                    <div className="h-2.5 rounded-full transition-all duration-700"
                                                        style={{ width: `${(item.value / 70) * 100}%`, backgroundColor: item.color }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
                                        <div className="bg-slate-50 rounded-xl p-3 text-center">
                                            <p className="text-2xl font-bold text-gray-800">70</p>
                                            <p className="text-xs text-gray-500 mt-0.5">Total Devices</p>
                                        </div>
                                        <div className="bg-emerald-50 rounded-xl p-3 text-center">
                                            <p className="text-2xl font-bold text-emerald-600">60%</p>
                                            <p className="text-xs text-gray-500 mt-0.5">Active Rate</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Area chart */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-800">Installation Trend</h3>
                                        <p className="text-xs text-gray-400 mt-0.5">GPS device installations over time</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {["1M", "3M", "6M", "1Y"].map((p) => (
                                            <button key={p} className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-blue-600 hover:text-white transition font-medium">
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <ResponsiveContainer width="100%" height={180}>
                                    <AreaChart data={monthlyData}>
                                        <defs>
                                            <linearGradient id="devGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="vehGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                        <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                                        <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                                        <Area type="monotone" dataKey="devices" name="Devices" stroke="#6366f1" strokeWidth={2.5} fill="url(#devGrad)" dot={false} />
                                        <Area type="monotone" dataKey="vehicles" name="Vehicles" stroke="#10b981" strokeWidth={2.5} fill="url(#vehGrad)" dot={false} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Bottom row */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-base font-bold text-gray-800">Recent Activity</h3>
                                        <button className="text-xs text-blue-600 hover:underline font-medium">View All →</button>
                                    </div>
                                    <div className="space-y-3">
                                        {recentActivities.map((act) => (
                                            <div key={act.id}
                                                className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-xl hover:bg-blue-50/50 transition">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center text-base border border-gray-100">
                                                        {act.type.includes("Install") ? "🔧" :
                                                            act.type.includes("Alloc") ? "📍" :
                                                                act.type.includes("Map") ? "🗺️" :
                                                                    act.type.includes("Client") ? "🏢" : "🔴"}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-800">{act.type}</p>
                                                        <p className="text-xs text-gray-500">{act.vehicle} · {act.tech}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right flex flex-col items-end gap-1">
                                                    <StatusBadge status={act.status} />
                                                    <span className="text-xs text-gray-400">{act.time}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
                                    <h3 className="text-base font-bold text-gray-800">Quick Info</h3>
                                    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 border border-indigo-100">
                                        <p className="text-xs text-indigo-500 font-semibold uppercase tracking-wide mb-1">Vehicles Tracked</p>
                                        <p className="text-3xl font-bold text-indigo-700">{vehicles?.length || 0}</p>
                                        <p className="text-xs text-indigo-400 mt-1">Across all clients</p>
                                    </div>
                                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-100">
                                        <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wide mb-1">Active Mappings</p>
                                        <p className="text-3xl font-bold text-emerald-700">{showMappingData?.length || 0}</p>
                                        <p className="text-xs text-emerald-400 mt-1">GPS ↔ Vehicle pairs</p>
                                    </div>
                                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-100">
                                        <p className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-1">Installations Today</p>
                                        <p className="text-3xl font-bold text-amber-700">7</p>
                                        <p className="text-xs text-amber-400 mt-1">By 3 technicians</p>
                                    </div>
                                    <div className="mt-auto pt-2 border-t border-gray-100">
                                        <p className="text-xs text-gray-400 text-center">🛰️ GPS Track Pro · Real-time fleet intelligence</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ══ USERS TABLE ══ */}
                    {activeTab === "users" && (
                        <div className="bg-white rounded-xl shadow-md overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">
                                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
                                        <tr>
                                            <th className="px-5 py-3 w-12">#</th>
                                            <th className="px-5 py-3">Name</th>
                                            <th className="px-5 py-3">Email</th>
                                            <th className="px-5 py-3">Role</th>
                                            <th className="px-5 py-3">Designation</th>
                                            <th className="px-5 py-3">Mobile</th>
                                            <th className="px-5 py-3 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {showUserData.length === 0 ? (
                                            <tr><td colSpan={7} className="py-16 text-center text-gray-400 text-sm">No users found</td></tr>
                                        ) : showUserData.map((user, index) => (
                                            <tr key={user._id || index} className="hover:bg-gray-50 transition">
                                                <td className="px-5 py-4 text-gray-400">{index + 1}</td>
                                                <td className="px-5 py-4 font-medium text-gray-800">{user.employee_id?.name || "—"}</td>
                                                <td className="px-5 py-4 text-gray-600">{user.email || "—"}</td>
                                                <td className="px-5 py-4">
                                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">{user.role?.name || "—"}</span>
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">{user.employee_id?.designation || "—"}</td>
                                                <td className="px-5 py-4 text-gray-600">{user.employee_id?.mobile_number || "—"}</td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-center gap-2">
                                                        <button onClick={() => handleViewUser(user)} className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition" title="View Details"><ViewIcon /></button>
                                                        <button onClick={() => handleEditUser(user)} className="p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition" title="Edit"><EditIcon /></button>
                                                        <button onClick={() => handleDeleteUser(user._id)} className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition" title="Delete"><DeleteIcon /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ══ CLIENTS TABLE ══ */}
                    {activeTab === "clients" && (
                        <div className="bg-white rounded-xl shadow-md overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">
                                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
                                        <tr>
                                            <th className="px-5 py-3 w-12">#</th>
                                            <th className="px-5 py-3">Name</th>
                                            <th className="px-5 py-3">GST Number</th>
                                            <th className="px-5 py-3">Address 1</th>
                                            <th className="px-5 py-3">Address 2</th>
                                            <th className="px-5 py-3">District</th>
                                            <th className="px-5 py-3">State</th>
                                            <th className="px-5 py-3">City</th>
                                            <th className="px-5 py-3 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {showClientData.length === 0 ? (
                                            <tr><td colSpan={9} className="py-16 text-center text-gray-400 text-sm">No clients found</td></tr>
                                        ) : showClientData.map((client, index) => (
                                            <tr key={client._id || index} className="hover:bg-gray-50 transition">
                                                <td className="px-5 py-4 text-gray-400">{index + 1}</td>
                                                <td className="px-5 py-4 font-medium text-gray-800">{client.contact_name || "—"}</td>
                                                <td className="px-5 py-4 text-gray-600">{client.gst_number || "—"}</td>
                                                <td className="px-5 py-4 text-gray-600">{client.address1 || "—"}</td>
                                                <td className="px-5 py-4 text-gray-600">{client.address2 || "—"}</td>
                                                <td className="px-5 py-4 text-gray-600">{client.district || "—"}</td>
                                                <td className="px-5 py-4">
                                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">{client.state || "—"}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">{client.city || "—"}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-center gap-2">
                                                        <button onClick={() => handleViewClient(client)} className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition" title="View Details"><ViewIcon /></button>
                                                        <button onClick={() => handleEditClient(client)} className="p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition" title="Edit"><EditIcon /></button>
                                                        <button onClick={() => handleDeleteClient(client._id)} className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition" title="Delete"><DeleteIcon /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ══ GPS VEHICLE MAPPING TABLE ══ */}
                    {activeTab === "gpsvehiclemapping" && (
                        <div className="bg-white rounded-xl shadow-md overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">
                                    <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
                                        <tr>
                                            <th className="px-5 py-3 w-12">#</th>
                                            <th className="px-5 py-3">GPS Device</th>
                                            <th className="px-5 py-3">Vehicle</th>
                                            <th className="px-5 py-3">Technician</th>
                                            <th className="px-5 py-3">Installation Date</th>
                                            <th className="px-5 py-3">Notes</th>
                                            <th className="px-5 py-3 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {showMappingData.length === 0 ? (
                                            <tr><td colSpan={7} className="py-16 text-center text-gray-400 text-sm">No mappings found</td></tr>
                                        ) : showMappingData.map((m, index) => (
                                            <tr key={m._id || index} className="hover:bg-gray-50 transition">
                                                <td className="px-5 py-4 text-gray-400">{index + 1}</td>
                                                <td className="px-5 py-4">
                                                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">{getGpsLabel(m.gps_device_id)}</span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">{getVehicleLabel(m.vehicle_id)}</span>
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">{getTechLabel(m.technician_id)}</td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {m.installation_date ? new Date(m.installation_date).toLocaleDateString("en-IN") : "—"}
                                                </td>
                                                <td className="px-5 py-4 text-gray-500 max-w-[160px] truncate">{m.installation_notes || "—"}</td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-center gap-2">
                                                        <button onClick={() => handleViewMapping(m)} className="p-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition" title="View Details"><ViewIcon /></button>
                                                        <button onClick={() => handleEditMapping(m)} className="p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition" title="Edit"><EditIcon /></button>
                                                        <button onClick={() => handleDeleteMapping(m._id)} className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition" title="Delete"><DeleteIcon /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <GpsDevices activeTab={activeTab} />
                    <GPSAllocation activeTab={activeTab} />
                    <VehicleManagement activeTab={activeTab} />
                </div>
            </main>

            {/* ══════════ ADD / EDIT MODAL ══════════ */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
                            <h2 className="text-base font-semibold text-gray-800">
                                {isEdit ? "Edit" : "Add"}{" "}
                                {activeTab === "users" ? "User" : activeTab === "clients" ? "Client" : "GPS Vehicle Mapping"}
                            </h2>
                            <button onClick={() => { setShowModal(false); resetAll(); }}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 text-xl font-bold transition">
                                &times;
                            </button>
                        </div>

                        <div className="px-6 py-5">

                            {/* ── USER FORM ── */}
                            {activeTab === "users" && (
                                <form autoComplete="off" className="space-y-4" onSubmit={handleUserSubmit} onKeyDown={preventEnterSubmit}>
                                    <FormInput label="User Name" placeholder="e.g. Vivek Singh" value={userData.name}
                                        onChange={(e) => setUserData({ ...userData, name: e.target.value })} />
                                    <FormInput label="Email" type="email" placeholder="e.g. vivek@gmail.com" value={userData.email}
                                        disabled={isSubmitted} onChange={(e) => setUserData({ ...userData, email: e.target.value })} />
                                    <FormInput label="Designation" placeholder="e.g. Administrator" value={userData.designation}
                                        onChange={(e) => setUserData({ ...userData, designation: e.target.value })} />
                                    <FormInput label="Mobile Number" placeholder="e.g. 9123456789" value={userData.mobile_number}
                                        onChange={(e) => setUserData({ ...userData, mobile_number: e.target.value })} />
                                    <FormInput label="Password" type="password" placeholder="••••••••" value={userData.password}
                                        onChange={(e) => setUserData({ ...userData, password: e.target.value })} />
                                    <FormSelect label="Role" value={userData.roleName} onChange={(e) => setUserData({ ...userData, roleName: e.target.value })}>
                                        <option value="">Select Role</option>
                                        {roles.map((u, i) => (<option key={u._id || i} value={u.role?.name}>{u.role?.name}</option>))}
                                    </FormSelect>
                                    <button type="submit" className="w-full bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 transition text-sm font-semibold">
                                        {isEdit ? "Update User" : "Add User"}
                                    </button>
                                </form>
                            )}

                            {/* ── CLIENT FORM ── */}
                            {activeTab === "clients" && (
                                <form autoComplete="off" className="space-y-4" onSubmit={handleClientSubmit} onKeyDown={preventEnterSubmit}>
                                    {[
                                        { label: "Contact Name", key: "contact_name", placeholder: "Contact Name" },
                                        { label: "GST Number", key: "gst_number", placeholder: "GST Number" },
                                        { label: "CIN Number", key: "cin_number", placeholder: "CIN Number" },
                                        { label: "Address 1", key: "address1", placeholder: "Address 1" },
                                        { label: "Address 2", key: "address2", placeholder: "Address 2" },
                                        { label: "City", key: "city", placeholder: "City" },
                                        { label: "District", key: "district", placeholder: "District" },
                                        { label: "State", key: "state", placeholder: "State" },
                                        { label: "Pincode", key: "pincode", placeholder: "Pincode" },
                                        { label: "Mobile Number", key: "mobile_number", placeholder: "Mobile Number" },
                                        { label: "WhatsApp Number", key: "whatsapp_number", placeholder: "WhatsApp Number" },
                                        { label: "Email ID", key: "email_id", placeholder: "Email ID", type: "email" },
                                        { label: "Entity Name", key: "entity_name", placeholder: "Entity Name" },
                                        { label: "Admin Email", key: "admin_email", placeholder: "Admin Email", type: "email" },
                                        { label: "Admin Mobile Number", key: "admin_mobile_number", placeholder: "Admin Mobile Number" },
                                        { label: "Password", key: "password", placeholder: "••••••••", type: "password" },
                                    ].map(({ label, key, placeholder, type }) => (
                                        <FormInput key={key} label={label} type={type || "text"} placeholder={placeholder}
                                            value={clientData[key]} onChange={(e) => setClientData({ ...clientData, [key]: e.target.value })} />
                                    ))}
                                    <button type="submit" className="w-full bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 transition text-sm font-semibold">
                                        {isEdit ? "Update Client" : "Add Client"}
                                    </button>
                                </form>
                            )}

                            {/* ── MAPPING FORM ── */}
                            {activeTab === "gpsvehiclemapping" && (
                                <form autoComplete="off" className="space-y-4" onSubmit={handleMappingSubmit} onKeyDown={preventEnterSubmit}>
                                    <FormSelect label="GPS Device" value={mappingData.gps_device_id}
                                        onChange={(e) => setMappingData({ ...mappingData, gps_device_id: e.target.value })}>
                                        <option value="">Select GPS Device</option>
                                        {gpsDevices.map((g) => (<option key={g._id} value={g._id}>{g.device_id || g.imei || g.name || g._id}</option>))}
                                    </FormSelect>
                                    <FormSelect label="Vehicle" value={mappingData.vehicle_id}
                                        onChange={(e) => setMappingData({ ...mappingData, vehicle_id: e.target.value })}>
                                        <option value="">Select Vehicle</option>
                                        {vehicles.map((v) => (<option key={v._id} value={v._id}>{v.vehicle_number || v.registration_number || v.name || v._id}</option>))}
                                    </FormSelect>
                                    <FormSelect label="Technician" value={mappingData.technician_id}
                                        onChange={(e) => setMappingData({ ...mappingData, technician_id: e.target.value })}>
                                        <option value="">Select Technician</option>
                                        {technicians.map((t) => (<option key={t._id} value={t._id}>{t.employee_id?.name || t.name || t.email || t._id}</option>))}
                                    </FormSelect>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Installation Date</label>
                                        <input required type="date" value={mappingData.installation_date}
                                            onChange={(e) => setMappingData({ ...mappingData, installation_date: e.target.value })}
                                            onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Installation Notes</label>
                                        <textarea rows={3} placeholder="e.g. Installed under dashboard"
                                            value={mappingData.installation_notes}
                                            onChange={(e) => setMappingData({ ...mappingData, installation_notes: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none" />
                                    </div>
                                    <button type="submit" className="w-full bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 transition text-sm font-semibold">
                                        {isEdit ? "Update Mapping" : "Add Mapping"}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════ VIEW DETAIL MODAL ══════════ */}
            {showViewModal && viewData && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">

                        {/* Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
                            <h2 className="text-base font-semibold text-gray-800">
                                {viewType === "user" && "👤 User Details"}
                                {viewType === "client" && "🏢 Client Details"}
                                {viewType === "mapping" && "🗺️ Mapping Details"}
                            </h2>
                            <button
                                onClick={() => { setShowViewModal(false); setViewData(null); setViewType(""); }}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 text-xl font-bold transition">
                                &times;
                            </button>
                        </div>

                        <div className="px-6 py-5 space-y-1">

                            {/* ── USER VIEW ── */}
                            {viewType === "user" && (
                                <>
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-xl font-bold text-white shadow">
                                            {viewData?.employee_id?.name?.charAt(0)?.toUpperCase() || "U"}
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-gray-800">{viewData?.employee_id?.name || "—"}</p>
                                            <span className="bg-blue-100 text-blue-700 px-3 py-0.5 rounded-full text-xs font-medium">
                                                {viewData?.role?.name || "No Role"}
                                            </span>
                                        </div>
                                    </div>
                                    {[
                                        { label: "Email", value: viewData?.email },
                                        { label: "Mobile", value: viewData?.employee_id?.mobile_number },
                                        { label: "Designation", value: viewData?.employee_id?.designation },
                                        { label: "Role", value: viewData?.role?.name },
                                    ].map(({ label, value }) => (
                                        <div key={label} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide w-32 shrink-0">{label}</span>
                                            <span className="text-sm text-gray-800 font-medium text-right">{value || "—"}</span>
                                        </div>
                                    ))}
                                </>
                            )}

                            {/* ── CLIENT VIEW ── */}
                            {viewType === "client" && (
                                <>
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-xl font-bold text-white shadow">
                                            {viewData?.contact_name?.charAt(0)?.toUpperCase() || "C"}
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-gray-800">{viewData?.contact_name || "—"}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">{viewData?.entity_name || "No entity"}</p>
                                        </div>
                                    </div>
                                    {[
                                        { label: "GST Number", value: viewData?.gst_number },
                                        { label: "CIN Number", value: viewData?.cin_number },
                                        { label: "Email", value: viewData?.email_id },
                                        { label: "Mobile", value: viewData?.mobile_number },
                                        { label: "WhatsApp", value: viewData?.whatsapp_number },
                                        { label: "Address 1", value: viewData?.address1 },
                                        { label: "Address 2", value: viewData?.address2 },
                                        { label: "City", value: viewData?.city },
                                        { label: "District", value: viewData?.district },
                                        { label: "State", value: viewData?.state },
                                        { label: "Pincode", value: viewData?.pincode },
                                        { label: "Entity Name", value: viewData?.entity_name },
                                        { label: "Admin Email", value: viewData?.admin_email },
                                        { label: "Admin Mobile", value: viewData?.admin_mobile_number },
                                    ].map(({ label, value }) => (
                                        <div key={label} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide w-32 shrink-0">{label}</span>
                                            <span className="text-sm text-gray-800 font-medium text-right max-w-[220px] break-words">{value || "—"}</span>
                                        </div>
                                    ))}
                                </>
                            )}

                            {/* ── MAPPING VIEW ── */}
                            {viewType === "mapping" && (
                                <>
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-indigo-600 flex items-center justify-center text-2xl shadow">
                                            🗺️
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-gray-800">GPS Mapping</p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {viewData?.installation_date
                                                    ? new Date(viewData.installation_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                                                    : "Date not set"}
                                            </p>
                                        </div>
                                    </div>
                                    {[
                                        { label: "GPS Device", value: getGpsLabel(viewData?.gps_device_id) },
                                        { label: "Vehicle", value: getVehicleLabel(viewData?.vehicle_id) },
                                        { label: "Technician", value: getTechLabel(viewData?.technician_id) },
                                        {
                                            label: "Install Date",
                                            value: viewData?.installation_date
                                                ? new Date(viewData.installation_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                                                : null
                                        },
                                        { label: "Notes", value: viewData?.installation_notes },
                                    ].map(({ label, value }) => (
                                        <div key={label} className="flex justify-between items-start py-3 border-b border-gray-50 last:border-0 gap-4">
                                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide w-32 shrink-0">{label}</span>
                                            <span className="text-sm text-gray-800 font-medium text-right">{value || "—"}</span>
                                        </div>
                                    ))}
                                </>
                            )}

                        </div>

                        {/* Footer close button */}
                        <div className="px-6 pb-5">
                            <button
                                onClick={() => { setShowViewModal(false); setViewData(null); setViewType(""); }}
                                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-semibold transition">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
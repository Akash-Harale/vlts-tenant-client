import React, { useState, useEffect } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { toast, Bounce } from "react-toastify";
import api from "../api/axiosInstance";
import axios from "axios";
import GpsDevices from "./gpsDevices";
import VehicleManagement from "./vehicleManagement";
import GPSAllocation from "./gpsAllocation";
ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
    const [managementOpen, setManagementOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [showModal, setShowModal] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userData, setUserData] = useState({
        name: "",
        email: "",
        roleName: "",
        designation: "",
        mobile_number: "",
        password: "",
    });
    const [clientData, setClientData] = useState({
        "contact_name": "",
        "gst_number": "",
        "cin_number": "",
        "address1": "",
        "address2": "",
        "city": "",
        "district": "",
        "state": "",
        "pincode": "",
        "whatsapp_number": "",
        "email_id": "",
        "entity_name": ""

    });
    const [showUserData, setShowUserData] = useState('');
    const [showClientData, setShowClientData] = useState('');
    const [showViewTenantData, setViewTenantData] = useState('')
    const [editData, setEditData] = useState(null);
    const [editUserData, setEditUserData] = useState(null);
    const [editId, setEditId] = useState(null);
    const [isEdit, setIsEdit] = useState(false);
    const [search, setSearch] = useState("");
    const [userType, setUserType] = useState("");
    const [showViewTenant, setShowViewTenant] = useState(false);
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [showCards, setShowCards] = useState(false);
    const [roles, setRoles] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const user = {
        name: "John Doe",
        email: "john@example.com",
    };
    const userChartData = {
        labels: ["UserA", "UserB", "UserC"],
        datasets: [
            { data: [5, 12, 3], backgroundColor: ["#3B82F6", "#10B981", "#F59E0B"] },
        ],
    };
    const tenantChartData = {
        labels: ["Tenant A", "Tenant B", "Tenant C"],
        datasets: [
            { data: [10, 7, 5], backgroundColor: ["#F87171", "#6366F1", "#FBBF24"] },
        ],
    };
    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        navigate("/");
    };
    const userdetail = () => {
        setShowCards(prev => !prev);
    };

    const handleUserSubmit = async (e) => {
        e.preventDefault();
        //  const result = await createUser(editData);
        try {
            let response;
            if (isEdit) {

                // UPDATE USER
                response = await api.put(
                    `/api/users/${editId}`,
                    userData
                );
                if (response?.status === 201 || response?.status === 200) {
                    toast.success(isEdit ? "User updated successfully!" : "User created successfully!");
                    await getTenantUser();
                    setShowModal(false);
                    setUserData({
                        name: "",
                        email: "",
                        roleName: "",
                        designation: "",
                        mobile_number: "",
                        password: "",
                    });

                    setIsEdit(false);
                    setEditId(null);
                    setIsSubmitted(true)
                }
            } else {
                response = await api.post(
                    "/api/users",
                    userData
                );
                if (response?.status === 201 || response?.status === 200) {
                    toast.success(isEdit ? "User updated successfully!" : "User created successfully!");
                    await getTenantUser();
                    setShowModal(false);
                    //return response.data;
                    setUserData({
                        name: "",
                        email: "",
                        roleName: "",
                        designation: "",
                        mobile_number: "",
                        password: "",
                    });

                    setIsEdit(false);
                    setEditId(null);
                }
            }


            //return null;
            console.log("Success:", response.data);
            //alert("Form submitted successfully!");

        } catch (error) {
            // console.log("ErrorshowUserData:", error?.response?.data);
            alert("Form submission failed!");
        }
        //if (!result) return;
        setEditData({
            name: "",
            email: "",
            roleName: "",
            designation: "",
            mobile_number: "",
            password: "",
        });
    };
    const getTenantUser = async () => {

        try {
            const response = await api.get("api/user");
            // console.log(response)
            const users = response?.data?.data || response?.data;
            //console.log(users)
            setShowUserData(users);
            setRoles(users)
            return users;
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Error Fetching User Data"
            );
            return null;
        }
    };

    const handleDeleteUser = async (id) => {
        // console.log(id)
        try {
            const res = await api.delete(`api/v1/auth/tenant/users/${id}`);

            setShowUserData((prev) =>
                prev.filter(
                    (user) =>

                        user._id !== id && user._id !== id
                )
            );

            toast.success(res.data.message || "Data deleted successfully!");

        } catch (error) {
            console.log(error);
        }
    };

    {/*const getRoles = async () => {

        try {
            const response = await api.get("api/v1/roles");
            // console.log(response)
            const roles = response?.data?.name || response?.data;
            setRoles(roles);
            return roles;
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Error Fetching user"
            );
            return null;
        }
    };*/}
    {/*} const getTenant = async () => {

        try {
            const response = await api.get("api/v1/platform/tenants");
            //console.log(response)
            const users = response?.data?.data || response?.data;
            setShowTenantData(users);
            return users;
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Error Fetching user"
            );
            return null;
        }
    };*/}
    const getTenantClient = async () => {

        try {
            const response = await api.get("api/clients");
            // console.log(response)
            const users = response?.data?.data || response?.data;
            //console.log(users)
            setShowClientData(users);
            setRoles(users)
            return users;
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Error Fetching Client Data"
            );
            return null;
        }
    };
    useEffect(() => {
        getTenantUser();
        getTenantClient();
        // getTenant();
    }, []);
    const handleEditUser = (user) => {
        // console.log(user)
        setUserData({
            name: user.employee_id.name || "",
            email: user.email || "",
            roleId: user.role?._id,
            designation: user.employee_id.designation || "",
            mobile_number: user.employee_id.mobile_number || "",
            password: "",
        });

        setEditId(user.id || user._id);
        setIsEdit(true);
        setIsSubmitted(true)
    };


    const handleClientSubmit = async (e) => {
        //console.log(editId)
        e.preventDefault();
        let response;
        if (isEdit) {
            response = await api.put(
                `/api/v1/tenant/clients/${editId}`,
                clientData
            );
            console.log(response)
            // console.log(response);
            try {
                if (response?.status === 201 || response?.status === 200) {
                    toast.success(isEdit ? response.data.message || "Client updated successfully!" : "Client created successfully!");
                    await getTenantClient();
                    setShowModal(false);
                }
            } catch (error) {
                console.error("Error occurred:", error.message);
            }
        } else {
            response = await api.post(
                "/api/v1/tenant/clients",
                clientData
            );
            // console.log(response);setShowUserData
            try {
                if (response?.status === 201 || response?.status === 200) {
                    toast.success(isEdit ? "Client updated successfully!" : "Client created successfully!");
                    await getTenantClient();
                    setShowModal(false);
                }
            } catch (error) {
                console.error("Error occurred:", error.message);
            }
        }
        setClientData({
            "contact_name": "",
            "gst_number": "",
            "cin_number": "",
            "address1": "",
            "address2": "",
            "city": "",
            "district": "",
            "state": "",
            "pincode": "",
            "whatsapp_number": "",
            "email_id": "",
            "entity_name": ""

        });
    };

    const handleEditClient = (client) => {
        // console.log(client)
        setClientData({
            contact_name: client?.contact_name,
            gst_number: client?.gst_number,
            cin_number: client?.cin_number,
            address1: client?.address1,
            address2: client?.address2,
            city: client?.city || "",
            district: client?.district,
            state: client?.state,
            pincode: client?.pincode,
            // mobile_number :client?.mobile_number || "",
            whatsapp_number: client?.whatsapp_number,
            email_id: client?.email_id,
            entity_name: client?.entity_name
        });

        setEditId(client.id || client._id);
        setIsEdit(true);
        //setIsSubmitted(true)
    };
    const handleDeleteClient = async (id) => {
        console.log(id)
        const confirmDelete = window.confirm("Are you sure you want to delete this client?");

        if (!confirmDelete) return;
        try {
            const res = await api.delete(`api/v1/tenant/clients/${id}`);

            setShowClientData((prev) =>
                prev.filter(
                    (client) =>

                        client._id !== id
                )
            );
            toast.success(res.data.message || "Data deleted successfully!");

        } catch (error) {
            console.log(error);
        }
    };
    return (
        <>
            <div className="flex h-screen bg-gray-100">
                {/* Sidebar overlay for mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-opacity-50 z-40 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside
                    className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-gray-900 text-gray-200 flex flex-col transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
                        }`}
                >
                    {/* Logo */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-white">
                        <img src={logo} alt="Logo" className="h-10 object-contain" />

                        <button
                            className="md:hidden text-xl text-gray-400 hover:text-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            ✕
                        </button>
                    </div>

                    {/* Menu */}
                    <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">

                        {/* Dashboard */}
                        <button
                            onClick={() => setActiveTab("dashboard")}
                            className={`cursor-pointer flex items-center gap-3 w-full px-4 py-2 rounded-lg transition ${activeTab === "dashboard"
                                ? "bg-gray-800 text-white"
                                : "hover:bg-gray-800 hover:text-white"
                                }`}
                        >
                            <span>📊</span>
                            Dashboard
                        </button>

                        {/* Management */}
                        <div>
                            <button
                                onClick={() => setManagementOpen(!managementOpen)}
                                className="cursor-pointer flex items-center justify-between w-full px-4 py-2 rounded-lg hover:bg-gray-800 transition"
                            >
                                <div className="flex items-center gap-3">
                                    <span>⚙️</span>
                                    Management
                                </div>
                                <span className="text-xs">{managementOpen ? "▲" : "▼"}</span>
                            </button>

                            {/* Submenu */}
                            {managementOpen && (
                                <div className="ml-3 mt-2 space-y-1 border-l border-gray-700 pl-3">

                                    {/* Users */}
                                    <button
                                        onClick={() => setActiveTab("users")}
                                        className={`cursor-pointer flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition ${activeTab === "users"
                                            ? "bg-gray-800 text-white"
                                            : "hover:bg-gray-800 hover:text-white"
                                            }`}
                                    >
                                        👤 Users
                                    </button>

                                    {/* Clients */}
                                    <button
                                        onClick={() => setActiveTab("clients")}
                                        className={`cursor-pointer flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition ${activeTab === "clients"
                                            ? "bg-gray-800 text-white"
                                            : "hover:bg-gray-800 hover:text-white"
                                            }`}
                                    >
                                        🏢 Clients
                                    </button>

                                    {/* GPS Devices */}
                                    <button
                                        onClick={() => setActiveTab("gpsdevices")}
                                        className={`cursor-pointer flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition ${activeTab === "gpsdevices"
                                            ? "bg-gray-800 text-white"
                                            : "hover:bg-gray-800 hover:text-white"
                                            }`}
                                    >
                                        📡 GPS Devices
                                    </button>
                                    <button
                                        onClick={() => setActiveTab("gpsallocation")}
                                        className={`cursor-pointer flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition ${activeTab === "gpsallocation"
                                            ? "bg-gray-800 text-white"
                                            : "hover:bg-gray-800 hover:text-white"
                                            }`}
                                    >
                                        📍 GPS Allocation
                                    </button>

                                    {/* Vehicles */}
                                    <button
                                        onClick={() => setActiveTab("vehiclemanagement")}
                                        className={`cursor-pointer flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition ${activeTab === "vehiclemanagement"
                                            ? "bg-gray-800 text-white"
                                            : "hover:bg-gray-800 hover:text-white"
                                            }`}
                                    >
                                        🚗 Vehicles
                                    </button>

                                </div>
                            )}
                        </div>
                    </nav>

                    {/* Footer */}
                    <div className="px-4 py-3 border-t border-gray-800 text-xs text-gray-400">
                        © 2026 Your App
                    </div>
                </aside>
                {/* Main Content */}
                <main className="flex-1 p-4 md:p-8 overflow-auto">
                    {/* Mobile hamburger */}
                    <button
                        className="md:hidden mb-4 text-gray-700 px-2 py-1 rounded bg-gray-200"
                        onClick={() => setSidebarOpen(true)}
                    >
                        ☰ Menu
                    </button>

                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                        <h1 className="text-2xl font-bold">
                            {activeTab === "dashboard"
                                ? "Dashboard"
                                : activeTab === "users"
                                    ? "User Management"
                                    : activeTab === "clients"
                                        ? "Clients"
                                        : activeTab === "gpsdevices"
                                            ? "" : ""}
                        </h1>
                        {!["gpsdevices", "gpsallocation", "vehiclemanagement", "dashboard"].includes(activeTab) && (
                            <button
                                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                                onClick={() => {
                                    setShowModal(true); setIsEdit(false);
                                    setEditData(null);
                                }}
                            >
                                Add {activeTab === "users" ? "User" : activeTab === "clients" ? "Clients" : activeTab === "tenantUsers" ? "Tenat" : ""}
                            </button>
                        )}
                        {activeTab === "dashboard" && (
                            <div className="relative inline-block bg-blue-600 rounded-full font-bold">
                                {/* Profile button */}
                                <button
                                    onClick={() => setOpen(!open)}
                                    className="p-2 rounded-full bg-blue-800 text-white"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user-round" aria-hidden="true"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>
                                </button>

                                {/* Dropdown */}
                                {open && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white border rounded shadow-lg p-3 over">
                                        <p className="font-semibold">Name:{user.name}</p>
                                        <p className="text-sm text-gray-500">Email:{user.email}</p>

                                        <hr className="my-2" />

                                        <button
                                            className={`cursor-pointer text-left px-4 py-2 rounded-lg border transition
                                }`}
                                            onClick={handleLogout}
                                        >
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>


                    {/* Dashboard Charts */}
                    {activeTab === "dashboard" && (
                        <>
                            <div className="p-6 bg-gray-100 min-h-screen">

                                {/* 🔍 Search Bar */}
                                <div className="mb-8 w-full">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition text-sm font-medium"
                                        />

                                        {/* Icon */}
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                                            🔍
                                        </span>
                                    </div>
                                </div>

                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">

                                    {/* Tenant */}
                                    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6 text-center">
                                        <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                                            Tenant
                                        </p>
                                        <p className="text-3xl font-bold text-gray-900">99</p>
                                    </div>

                                    {/* Clients */}
                                    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6 text-center">
                                        <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                                            Clients
                                        </p>
                                        <p className="text-3xl font-bold text-gray-900">99</p>
                                    </div>

                                    {/* Users */}
                                    <div
                                        onClick={userdetail}
                                        className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6 text-center cursor-pointer hover:bg-blue-50"
                                    >
                                        <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                                            Users
                                        </p>
                                        <p className="text-3xl font-bold text-gray-900">99</p>
                                    </div>

                                </div>

                                {showCards && (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

                                        {/* Platform */}
                                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-5 rounded-xl shadow-md text-center hover:scale-105 transition">
                                            <p className="text-sm opacity-80">Platform</p>
                                            <p className="text-2xl font-bold mt-1">10</p>
                                        </div>

                                        {/* Tenant */}
                                        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-5 rounded-xl shadow-md text-center hover:scale-105 transition">
                                            <p className="text-sm opacity-80">Tenant</p>
                                            <p className="text-2xl font-bold mt-1">30</p>
                                        </div>

                                        {/* Client */}
                                        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-5 rounded-xl shadow-md text-center hover:scale-105 transition">
                                            <p className="text-sm opacity-80">Client</p>
                                            <p className="text-2xl font-bold mt-1">59</p>
                                        </div>

                                    </div>
                                )}

                            </div>

                            {/*<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div className="bg-white p-4 rounded shadow">
                                <h2 className="text-xl font-bold mb-4 text-center">User Roles</h2>
                                <Doughnut data={userChartData} />
                            </div>
                            <div className="bg-white p-4 rounded shadow">
                                <h2 className="text-xl font-bold mb-4 text-center">Tenant Users</h2>
                                <Doughnut data={tenantChartData} />
                            </div>
                        </div>*/}
                        </>

                    )}

                    {/* Tables */}
                    {activeTab === "users" && (
                        <div className="p-4 bg-gray-100 min-h-screen">
                            <div className="bg-white rounded-xl shadow-md overflow-hidden">

                                {/* Header */}
                                {/*<div className="flex justify-between items-center px-6 py-4 border-b">
                                    <h2 className="text-lg font-semibold text-gray-700">User Management</h2>
                                </div>*/}

                                {/* Table */}
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm text-left">

                                        {/* Head */}
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="px-6 py-3">ID</th>
                                                <th className="px-6 py-3">Name</th>
                                                <th className="px-6 py-3">Email</th>
                                                <th className="px-6 py-3">Role</th>
                                                <th className="px-6 py-3">Designation</th>
                                                <th className="px-6 py-3">Mobile</th>
                                                <th className="px-6 py-3 text-center">Actions</th>
                                            </tr>
                                        </thead>

                                        {/* Body */}
                                        <tbody className="divide-y">
                                            {showUserData?.map?.((user, index) => (
                                                <tr
                                                    key={user.id || index}
                                                    className="hover:bg-gray-50 transition"
                                                >
                                                    <td className="px-6 py-4 text-center">{index + 1}</td>

                                                    <td className="px-6 py-4 font-medium text-gray-800">
                                                        {user.employee_id.name}
                                                    </td>

                                                    <td className="px-6 py-4 text-gray-600">
                                                        {user.email}
                                                    </td>

                                                    {/* Role badge */}
                                                    <td className="px-6 py-4">
                                                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                                                            {user.role.name}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-4 text-gray-600">
                                                        {user.employee_id.designation}
                                                    </td>

                                                    <td className="px-6 py-4 text-gray-600">
                                                        {user.employee_id.mobile_number}
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="flex justify-center gap-2">

                                                            {/* Edit */}
                                                            <button
                                                                className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition"
                                                                onClick={() => {
                                                                    handleEditUser(user);
                                                                    setIsEdit(true);
                                                                    setShowModal(true);
                                                                }}
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    width="18"
                                                                    height="18"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2"
                                                                >
                                                                    <path d="M12 20h9" />
                                                                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                                                </svg>
                                                            </button>

                                                            {/* Delete */}
                                                            <button
                                                                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition"
                                                                onClick={() => handleDeleteUser(user._id)}
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    width="18"
                                                                    height="18"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2"
                                                                >
                                                                    <path d="M3 6h18" />
                                                                    <path d="M8 6v14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" />
                                                                    <path d="M10 11v6" />
                                                                    <path d="M14 11v6" />
                                                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                                </svg>
                                                            </button>

                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "clients" && (
                        <div className="p-4 bg-gray-100 min-h-screen">
                            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-sm text-left">
                                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                            <tr>
                                                <th className="px-6 py-3">Name</th>
                                                <th className="px-6 py-3">GST Number</th>
                                                <th className="px-6 py-3">Address 1</th>
                                                <th className="px-6 py-3">Address 2</th>
                                                <th className="px-6 py-3">District</th>
                                                <th className="px-6 py-3">State</th>
                                                <th className="px-6 py-3">City</th>
                                                <th className="px-6 py-3 text-center">Actions</th>
                                            </tr>
                                        </thead>

                                        {/* Body */}
                                        <tbody className="divide-y">
                                            {showClientData?.map?.((client, index) => (
                                                <tr
                                                    key={client.id || index}
                                                    className="hover:bg-gray-50 transition"
                                                >
                                                    {/* Name */}
                                                    <td className="px-6 py-4 font-medium text-gray-800">
                                                        {client.contact_name}
                                                    </td>

                                                    {/* GST */}
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {client.gst_number}
                                                    </td>

                                                    {/* Address */}
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {client.address1}
                                                    </td>

                                                    <td className="px-6 py-4 text-gray-600">
                                                        {client.address2}
                                                    </td>

                                                    {/* Location badges */}
                                                    <td className="px-6 py-4">
                                                        <span className="text-gray-700 px-3 py-1 rounded-full text-xs">
                                                            {client.district}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                                                            {client.state}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                                                            {client.city}
                                                        </span>
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="flex justify-center gap-2">

                                                            {/* Edit */}
                                                            <button
                                                                className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition"
                                                                onClick={() => {
                                                                    handleEditClient(client);
                                                                    setIsEdit(true);
                                                                    setShowModal(true);
                                                                }}
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    width="18"
                                                                    height="18"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2"
                                                                >
                                                                    <path d="M12 20h9" />
                                                                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                                                </svg>
                                                            </button>

                                                            {/* Delete */}
                                                            <button
                                                                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition"
                                                                onClick={() => handleDeleteClient(client._id)}
                                                            >
                                                                <svg
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    width="18"
                                                                    height="18"
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2"
                                                                >
                                                                    <path d="M3 6h18" />
                                                                    <path d="M8 6v14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" />
                                                                    <path d="M10 11v6" />
                                                                    <path d="M14 11v6" />
                                                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                                </svg>
                                                            </button>

                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                    <GpsDevices activeTab={activeTab} />
                    <GPSAllocation activeTab={activeTab} />
                    <VehicleManagement activeTab={activeTab} />
                    {/* Modal */}
                    {showModal && (
                        <div className="fixed inset-0  bg-opacity-50 flex items-start justify-center z-50 pt-20 px-4">
                            <div className="max-h-[80vh] overflow-y-auto bg-white rounded-lg w-full max-w-md p-6 relative transform transition-transform duration-300 ease-out animate-slideDown">
                                <button
                                    className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 text-xl font-bold"
                                    onClick={() => {
                                        setShowModal(false); setIsEdit(false);
                                        setEditData(null);
                                    }}
                                >
                                    &times;
                                </button>
                                <h2 className="text-xl font-bold mb-4">
                                    {isEdit ? "Edit" : "Add"} {activeTab === "users" ? "User" : activeTab === "clients"
                                        ? "Client" : activeTab === "roles"
                                            ? "Roles" : "Tenant"}
                                </h2>

                                {activeTab === "users" && (
                                    <>
                                        {/*<div>
                                                <p className="text-gray-700 font-semibold mb-1">User Type:</p>
                                                <div className="flex gap-4">
                                                    <label className="flex items-center gap-2">
                                                        <input type="radio" name="usertype" checked={userType === "Platform"} value="Platform" className="form-radio" onChange={(e) => setUserType(e.target.value)} />
                                                        Platfom
                                                    </label>
                                                    <input
                                                        type="radio"
                                                        name="usertype"
                                                        value="Tenant"
                                                        required
                                                        checked={userType === "Tenant"}
                                                        className="form-radio"
                                                        onChange={(e) => setUserType(e.target.value)}
                                                    />
                                                    Tenant
                                                </div>
                                                <div>

                                                    {userType === "Tenant" && (
                                                        <label className="block text-gray-700 font-semibold mb-1"> Tenant:
                                                            <select className="mt-3 border p-2 rounded">
                                                                <option value="">Select Tenant</option>
                                                                <option value="Individual">TenantA</option>
                                                                <option value="Company">TenantB</option>
                                                            </select>
                                                        </label>
                                                    )}
                                                </div>
                                            </div>*/}
                                        <form className="space-y-4" onSubmit={handleUserSubmit}>
                                            <label className="block text-gray-700 font-semibold mb-1">User Name:</label>
                                            <input
                                                placeholder="Name"
                                                required
                                                value={userData?.name || ""}
                                                onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Email:</label>
                                            <input
                                                placeholder="Email"
                                                value={userData?.email || ""}
                                                required
                                                disabled={isSubmitted}
                                                onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            {!isEdit ? (
                                                <div>
                                                    <label className="block text-gray-700 font-semibold mb-1">
                                                        Role:
                                                    </label>

                                                    <select
                                                        className="w-full px-4 py-2 border rounded"
                                                        value={userData?.roleName || ""}
                                                        onChange={(e) =>
                                                            setUserData({ ...userData, roleName: e.target.value })
                                                        }
                                                    >
                                                        <option value="">Select Role</option>

                                                        {roles.map((role) => (
                                                            <option key={role?._id} value={role?.role?.name}>
                                                                {role?.role?.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            ) : (
                                                <div>
                                                    <label className="block text-gray-700 font-semibold mb-1">
                                                        Role:
                                                    </label>

                                                    <select
                                                        className="w-full px-4 py-2 border rounded"
                                                        value={userData?.roleId || ""}
                                                        onChange={(e) =>
                                                            setUserData({ ...userData, roleId: e.target.value })
                                                        }
                                                    >
                                                        <option value="">Select Role</option>

                                                        {roles.map((role) => (
                                                            <option key={role?._id} value={role?.role?._id}>
                                                                {role?.role?.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}
                                            <label className="block text-gray-700 font-semibold mb-1">Designation:</label>
                                            <input
                                                placeholder="Designation"
                                                required
                                                value={userData?.designation || ""}
                                                onChange={(e) => setUserData({ ...userData, designation: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Mobile Number:</label>
                                            <input
                                                placeholder="Mobile No." required
                                                value={userData?.mobile_number || ""}
                                                onChange={(e) => setUserData({ ...userData, mobile_number: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Password:</label>
                                            <input
                                                placeholder="Password" required
                                                value={userData?.password || ""}
                                                onChange={(e) => setUserData({ ...userData, password: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <button className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition">
                                                {isEdit ? "Update" : "Add"} {activeTab === "users" ? "User" : ""}
                                            </button>
                                        </form>
                                    </>
                                )}

                                <form className="space-y-4" onSubmit={handleClientSubmit}>
                                    {activeTab === "clients" && (
                                        <>
                                            <label className="block text-gray-700 font-semibold mb-1">Name:</label>
                                            <input
                                                placeholder="Name" required
                                                value={clientData?.contact_name || ""}
                                                onChange={(e) => setClientData({ ...clientData, contact_name: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />


                                            <label className="block text-gray-700 font-semibold mb-1">GST Number:</label>
                                            <input
                                                placeholder="GST Number" required
                                                value={clientData?.gst_number || ""}
                                                onChange={(e) => setClientData({ ...clientData, gst_number: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">CIN Number:</label>
                                            <input
                                                placeholder="Corporate Information Number" required
                                                value={clientData?.cin_number || ""}
                                                onChange={(e) => setClientData({ ...clientData, cin_number: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Aaddress 1:</label>
                                            <input
                                                placeholder="Address 1" required
                                                value={clientData?.address1 || ""}
                                                onChange={(e) => setClientData({ ...clientData, address1: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Address 2:</label>
                                            <input
                                                placeholder="Address 2" required
                                                value={clientData?.address2 || ""}
                                                onChange={(e) => setClientData({ ...clientData, address2: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">City:</label>
                                            <input
                                                placeholder="City" required
                                                value={clientData?.city || ""}
                                                onChange={(e) => setClientData({ ...clientData, city: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">District:</label>
                                            <input
                                                placeholder="District" required
                                                value={clientData?.district || ""}
                                                onChange={(e) => setClientData({ ...clientData, district: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">State:</label>
                                            <input
                                                placeholder="State" required
                                                value={clientData?.state || ""}
                                                onChange={(e) => setClientData({ ...clientData, state: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Pincode:</label>
                                            <input
                                                placeholder="Pincode" required
                                                value={clientData?.pincode || ""}
                                                onChange={(e) => setClientData({ ...clientData, pincode: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            {/*} <label className="block text-gray-700 font-semibold mb-1">Mobile Number:</label>
                                            <input
                                                placeholder="Mobile Number" required
                                                value={clientData?.mobile_number || ""}
                                                onChange={(e) => setClientData({ ...clientData, mobile_number: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />*/}
                                            <label className="block text-gray-700 font-semibold mb-1">Whatsapp Number:</label>
                                            <input
                                                placeholder="Whatsapp Number" required
                                                value={clientData?.whatsapp_number || ""}
                                                onChange={(e) => setClientData({ ...clientData, whatsapp_number: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Email Id:</label>
                                            <input
                                                placeholder="Email Id" required
                                                value={clientData?.email_id || ""}
                                                onChange={(e) => setClientData({ ...clientData, email_id: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />
                                            <label className="block text-gray-700 font-semibold mb-1">Entity Name:</label>
                                            <input
                                                placeholder="Entity Name" required
                                                value={clientData?.entity_name || ""}
                                                onChange={(e) => setClientData({ ...clientData, entity_name: e.target.value })}
                                                className="w-full px-4 py-2 border rounded"
                                            />

                                        </>
                                    )}
                                    <button className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition">
                                        {isEdit ? "Update" : "Add"} {activeTab === "clients" ? "Client" : ""}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
import React, { useState, useEffect } from 'react';
import { toast } from "react-toastify";
import api from "../api/axiosInstance";

const VehicleManagement = ({ activeTab }) => {
    if (activeTab !== "vehiclemanagement") return null;

    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState("");
    const [vehicles, setVehicles] = useState([]);
    const [clients, setClients] = useState([]);
    const [selectedClientId, setSelectedClientId] = useState("");

    const emptyForm = {
        client_id: "",
        make: "",
        model: "",
        registration_number: "",
        manufacturing_year: "",
        chassis_number: "",
        engine_number: "",
        date_of_subscription: "",
        regn_valid_upto: "",
        availability_place: "",
        next_available_date: "",
        status: "ACTIVE",
    };

    const [form, setForm] = useState({ ...emptyForm });

    // ── GET Clients (for dropdown) ───────────────────────────
    const getClients = async () => {
        try {
            const response = await api.get("/api/clients");
            const data = response?.data?.clients || response?.data?.data || response?.data;
            setClients(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching clients:", error);
        }
    };

    // ── GET Vehicles by client_id ────────────────────────────
    const getVehiclesByClient = async (clientId) => {
        if (!clientId) { setVehicles([]); return; }
        try {
            const response = await api.get(`/api/vehicle/client/${clientId}`);
            const data = response?.data?.data || response?.data;
            setVehicles(Array.isArray(data) ? data : []);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Error Fetching Vehicles");
            setVehicles([]);
        }
    };

    useEffect(() => {
        getClients();
    }, []);

    // Jab client change ho tab vehicles fetch karo
    useEffect(() => {
        getVehiclesByClient(selectedClientId);
    }, [selectedClientId]);

    // ── Reset form ───────────────────────────────────────────
    const resetForm = () => {
        setForm({ ...emptyForm });
        setIsEdit(false);
        setEditId("");
    };

    // ── POST / PUT ───────────────────────────────────────────
    const handleVehicleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Date fields ko ISO string mein convert karo
            const payload = {
                ...form,
                manufacturing_year: Number(form.manufacturing_year),
                date_of_subscription: form.date_of_subscription
                    ? new Date(form.date_of_subscription).toISOString() : "",
                regn_valid_upto: form.regn_valid_upto
                    ? new Date(form.regn_valid_upto).toISOString() : "",
                next_available_date: form.next_available_date
                    ? new Date(form.next_available_date).toISOString() : "",
            };

            let response;
            if (isEdit) {
                response = await api.put(`/api/vehicle/${editId}`, payload);
            } else {
                response = await api.post("/api/vehicle", payload);
            }

            if (response?.status === 200 || response?.status === 201) {
                toast.success(isEdit ? "Vehicle updated successfully!" : "Vehicle created successfully!");
                await getVehiclesByClient(selectedClientId);
                setShowModal(false);
                resetForm();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Form submission failed!");
        }
    };

    // ── DELETE ───────────────────────────────────────────────
    const handleDeleteVehicle = async (id) => {
        if (!window.confirm("Are you sure you want to delete this vehicle?")) return;
        try {
            const res = await api.delete(`/api/vehicle/${id}`);
            setVehicles((prev) => prev.filter((v) => v.vehicleId !== id));
            toast.success(res?.data?.message || "Vehicle deleted successfully!");
        } catch (error) {
            toast.error("Delete failed!");
        }
    };

    // ── Edit — fill form ─────────────────────────────────────
    const handleEditVehicle = (v) => {
        setForm({
            client_id: v.client_id || "",
            make: v.make || "",
            model: v.model || "",
            registration_number: v.registration_number || "",
            manufacturing_year: v.manufacturing_year || "",
            chassis_number: v.chassis_number || "",
            engine_number: v.engine_number || "",
            date_of_subscription: v.date_of_subscription
                ? v.date_of_subscription.substring(0, 10) : "",
            regn_valid_upto: v.regn_valid_upto
                ? v.regn_valid_upto.substring(0, 10) : "",
            availability_place: v.availability_place || v.place_of_availability || "",
            next_available_date: v.next_available_date
                ? v.next_available_date.substring(0, 10) : "",
            status: v.status || "ACTIVE",
        });
        setEditId(v.vehicleId || v._id);
        setIsEdit(true);
        setShowModal(true);
    };

    // ── Icons ────────────────────────────────────────────────
    const EditIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
    );
    const DeleteIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18" />
            <path d="M8 6v14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" />
            <path d="M10 11v6" /><path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
    );

    // ── Form field config ────────────────────────────────────
    const textFields = [
        { label: "Make", key: "make", placeholder: "e.g. OLA" },
        { label: "Model", key: "model", placeholder: "e.g. S1 Pro" },
        { label: "Registration Number", key: "registration_number", placeholder: "e.g. KA01KF4822" },
        { label: "Manufacturing Year", key: "manufacturing_year", placeholder: "e.g. 2022" },
        { label: "Chassis Number", key: "chassis_number", placeholder: "e.g. MAT612345678901" },
        { label: "Engine Number", key: "engine_number", placeholder: "e.g. ENG123456" },
        { label: "Availability Place", key: "availability_place", placeholder: "e.g. Pune Depot" },
    ];

    const dateFields = [
        { label: "Date of Subscription", key: "date_of_subscription" },
        { label: "Registration Valid Upto", key: "regn_valid_upto" },
        { label: "Next Available Date", key: "next_available_date" },
    ];

    return (
        <>
            <div className="p-4 md:p-8">

                {/* ── Header ── */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">Vehicle Management</h2>

                    <div className="flex items-center gap-3 flex-wrap">
                        {/* Client filter dropdown */}
                        <select
                            className="border border-gray-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            value={selectedClientId}
                            onChange={(e) => setSelectedClientId(e.target.value)}
                        >
                            <option value="">All Clients / Select Client</option>
                            {clients.map((c) => (
                                <option key={c._id} value={c._id}>
                                    {c.contact_name || c.entity_name || c._id}
                                </option>
                            ))}
                        </select>

                        <button
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                            onClick={() => { resetForm(); setShowModal(true); }}
                        >
                            + Add Vehicle
                        </button>
                    </div>
                </div>

                {/* ── Table ── */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
                                <tr>
                                    <th className="px-5 py-3 w-10">#</th>
                                    <th className="px-5 py-3">Make</th>
                                    <th className="px-5 py-3">Model</th>
                                    <th className="px-5 py-3">Registration</th>
                                    <th className="px-5 py-3">Year</th>
                                    <th className="px-5 py-3">Chassis No.</th>
                                    <th className="px-5 py-3">Engine No.</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Location</th>
                                    <th className="px-5 py-3">Next Available</th>
                                    <th className="px-5 py-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {vehicles.length === 0 ? (
                                    <tr>
                                        <td colSpan={11} className="py-16 text-center text-gray-400 text-sm">
                                            {selectedClientId
                                                ? "🚗 No vehicles found for this client"
                                                : "👆 Select a client to view vehicles"}
                                        </td>
                                    </tr>
                                ) : (
                                    vehicles.map((v, index) => (
                                        <tr key={v.vehicleId || index} className="hover:bg-gray-50 transition">
                                            <td className="px-5 py-4 text-gray-400">{index + 1}</td>
                                            <td className="px-5 py-4 font-medium text-gray-800">{v.make || "—"}</td>
                                            <td className="px-5 py-4 text-gray-600">{v.model || "—"}</td>
                                            <td className="px-5 py-4 text-gray-600">{v.registration_number || "—"}</td>
                                            <td className="px-5 py-4 text-gray-600">{v.manufacturing_year || "—"}</td>
                                            <td className="px-5 py-4 text-gray-600">{v.chassis_number || "—"}</td>
                                            <td className="px-5 py-4 text-gray-600">{v.engine_number || "—"}</td>
                                            <td className="px-5 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium
                                                    ${v.status === "ACTIVE"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"}`}>
                                                    {v.status || "—"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                                    {v.place_of_availability || v.availability_place || "—"}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-gray-600">
                                                {v.next_available_date
                                                    ? new Date(v.next_available_date).toLocaleDateString("en-IN")
                                                    : "—"}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        className="p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition"
                                                        onClick={() => handleEditVehicle(v)}>
                                                        <EditIcon />
                                                    </button>
                                                    <button
                                                        className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition"
                                                        onClick={() => handleDeleteVehicle(v.vehicleId || v._id)}>
                                                        <DeleteIcon />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ══════════ MODAL ══════════ */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">

                        {/* Modal header */}
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4
                            flex items-center justify-between rounded-t-2xl z-10">
                            <h2 className="text-base font-semibold text-gray-800">
                                {isEdit ? "Edit Vehicle" : "Add Vehicle"}
                            </h2>
                            <button
                                onClick={() => { setShowModal(false); resetForm(); }}
                                className="w-8 h-8 flex items-center justify-center rounded-full
                                    hover:bg-gray-100 text-gray-500 hover:text-gray-800 text-xl font-bold transition">
                                &times;
                            </button>
                        </div>

                        {/* Form */}
                        <form autoComplete="off" className="px-6 py-5 space-y-4" onSubmit={handleVehicleSubmit}>

                            {/* Client dropdown */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Client <span className="text-red-500">*</span></label>
                                <select
                                    required
                                    value={form.client_id}
                                    onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                                        focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="">Select Client</option>
                                    {clients.map((c) => (
                                        <option key={c._id} value={c._id}>
                                            {c.contact_name || c.entity_name || c._id}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Text fields */}
                            {textFields.map(({ label, key, placeholder }) => (
                                <div key={key}>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        {label} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        required type="text" placeholder={placeholder}
                                        value={form[key] || ""}
                                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                                            focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                            ))}

                            {/* Date fields */}
                            {dateFields.map(({ label, key }) => (
                                <div key={key}>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        {label} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        required type="date"
                                        value={form[key] || ""}
                                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                                            focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                                    />
                                </div>
                            ))}

                            {/* Status */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
                                        focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="ACTIVE">ACTIVE</option>
                                    <option value="INACTIVE">INACTIVE</option>
                                </select>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-3 pt-1">
                                <button type="submit"
                                    className="flex-1 bg-green-600 text-white py-2.5 rounded-lg
                                        hover:bg-green-700 transition text-sm font-semibold">
                                    {isEdit ? "Update Vehicle" : "Add Vehicle"}
                                </button>
                                <button type="button"
                                    onClick={() => { setShowModal(false); resetForm(); }}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg
                                        hover:bg-gray-200 transition text-sm font-semibold">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default VehicleManagement;
import { React, useState, useEffect } from 'react'
import { toast, Bounce } from "react-toastify";
import api from "../api/axiosInstance3005";
const VehicleManagement = ({ activeTab }) => {
    if (activeTab !== "vehiclemanagement") return null;
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedClient, setSelectedClient] = useState("");
    const [vehicle, setVehicle] = useState("");
    const [editId, setEditId] = useState("");
    const clients = ["Client A", "Client B", "Client C"];
    const [form, setForm] = useState({
        make: "",
        model: "",
        regestration_number: "",
        manufacturing_year: "",
        place_of_availability: "",
        next_available_date: "",

    });
    const vehiclesByClient = {
        "Client A": [
            {
                make: "111111",
                model: "Car",
                registration_number: "AA1111",
                manufacturing_year: 2020,
                status: "active",
                availability_place: "Delhi",
                next_available_date: "2026-04-25T10:00",
            },
        ],
        "Client B": [
            {
                make: "3333333",
                model: "Truck",
                registration_number: "33333333",
                manufacturing_year: 2022,
                status: "active",
                availability_place: "Nagpur",
                next_available_date: "2026-03-30T18:00",
            },
        ],
    };
    const vehicles = vehiclesByClient[selectedClient] || [];
    const handleVehicleSubmit = async (e) => {
        e.preventDefault();

        try {
            let response;

            // console.log("Submitting role:", form);

            if (isEdit) {
                response = await api.put(`/api/vehicles/${editId}`, form);
                await getVehicles();
            } else {
                response = await api.post("/api/vehicles", form);
                await getVehicles();
                //console.log(response)
            }

            if (response?.status === 200 || response?.status === 201) {
                toast.success(isEdit ? response.message||"Vehicle updated successfully!" : "Vehicle created successfully!");

                setShowModal(false);
                setIsEdit(false);
                //setEditId(null);
            }

            console.log("Success:", response.data);

        } catch (error) {
            console.log("Error:", error);
            console.log("Error response:", error?.response);

            const message = error?.response?.data?.message || "Form submission failed!";
            alert(message);
        }
    };
    const getVehicles = async () => {

        try {
            const response = await api.get("api/vehicles");
            //console.log(response)
            const vehicles = response?.data?.data || response?.data;
            console.log(vehicles)
            setVehicle(vehicles);
            return vehicles;
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Error Fetching Data"
            );
            return null;
        }
    };
    useEffect(() => {
        getVehicles();
    }, []);
    const handleDeleteVehicle = async (id) => {
        console.log(id)
        const confirmDelete = window.confirm("Are you sure you want to delete?");

        if (!confirmDelete) return;
        try {
            const res = await api.delete(`api/vehicles/${id}`);

            setGps((prev) =>
                prev.filter(
                    (vehicle) =>

                        vehicle._id !== id
                )
            );
            toast.success(res.data.message || "Data deleted successfully!");

        } catch (error) {
            console.log(error);
        }
    };
    return (
        <>
            <div className="p-4">
                {/* Dropdown */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">Vehicle Management</h2>
                    <select
                        className="border px-4 py-2 rounded mb-4"
                        value={selectedClient}
                        onChange={(e) => setSelectedClient(e.target.value)}
                    >
                        <option value="">Select Client</option>
                        {clients.map((client, index) => (
                            <option key={index} value={client}>
                                {client}
                            </option>
                        ))}
                    </select>
                    <button
                        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                        onClick={() => {
                            setShowModal(true);
                            setIsEdit(false);
                            //setForm({ name: "", scope: "" });
                        }}
                    >
                        Add Vehicle
                    </button>
                </div>


                {/* Table (only show when client selected) */}
                {selectedClient && (
                    <div className="p-4 bg-gray-100 min-h-screen">
                        <div className="bg-white rounded-xl shadow-md overflow-hidden">

                            {/* Header */}
                            {/*<div className="flex justify-between items-center px-6 py-4 border-b">
                                <h2 className="text-lg font-semibold text-gray-700">
                                    Vehicle Management
                                </h2>
                            </div>*/}

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">

                                    {/* Head */}
                                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-3">Make</th>
                                            <th className="px-6 py-3">Model</th>
                                            <th className="px-6 py-3">Registration</th>
                                            <th className="px-6 py-3">Year</th>
                                            <th className="px-6 py-3">Status</th>
                                            <th className="px-6 py-3">Location</th>
                                            <th className="px-6 py-3">Next Available</th>
                                            <th className="px-6 py-3 text-center">Action</th>
                                        </tr>
                                    </thead>

                                    {/* Body */}
                                    <tbody className="divide-y">
                                        {vehicle.length > 0 ? (
                                            vehicle.map((v, i) => (
                                                <tr key={i} className="hover:bg-gray-50 transition">

                                                    {/* Make */}
                                                    <td className="px-6 py-4 font-medium text-gray-800">
                                                        {v.make}
                                                    </td>

                                                    {/* Model */}
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {v.model}
                                                    </td>

                                                    {/* Registration */}
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {v.registration_number}
                                                    </td>

                                                    {/* Year */}
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {v.manufacturing_year}
                                                    </td>

                                                    {/* Status badge */}
                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-xs ${v.status === "active"
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-red-100 text-red-700"
                                                                }`}
                                                        >
                                                            {v.status}
                                                        </span>
                                                    </td>

                                                    {/* Location */}
                                                    <td className="px-6 py-4">
                                                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                                                            {v.place_of_availability}
                                                        </span>
                                                    </td>

                                                    {/* Date */}
                                                    <td className="px-6 py-4 text-gray-600">
                                                        {new Date(v.next_available_date).toLocaleString()}
                                                    </td>

                                                    {/* Actions */}
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="flex justify-center gap-2">

                                                            {/* Edit */}
                                                            <button
                                                                className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition"
                                                                onClick={() => {
                                                                    setForm(v);
                                                                    setEditId(v?.vehicleId)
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
                                                            <button className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition" onClick={() => handleDeleteVehicle(v?._vehicleId)}>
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
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="8"
                                                    className="text-center px-6 py-6 text-gray-400"
                                                >
                                                    🚗 No vehicles found
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {/*  MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-opacity-40 flex justify-center items-center transform transition-transform duration-300 ease-out animate-slideDown">
                    <div className="bg-white p-6 rounded w-96 space-y-4">

                        <h2 className="text-lg font-bold">
                            {isEdit ? "Edit Vehicle" : "Add Vehicle"}
                        </h2>
                        <form className="space-y-4" onSubmit={handleVehicleSubmit}>
                            <label className="block text-gray-700 font-semibold mb-1">Make:</label>
                            <input
                                type="text" required
                                placeholder="make"
                                className="w-full border p-2 rounded"
                                value={form.make}
                                onChange={(e) =>
                                    setForm({ ...form, make: e.target.value })
                                }
                            />

                            <label className="block text-gray-700 font-semibold mb-1">Model:</label>
                            <input
                                type="text"
                                required
                                placeholder="model"
                                className="w-full border p-2 rounded"
                                value={form.model}
                                onChange={(e) =>
                                    setForm({ ...form, model: e.target.value })
                                }
                            />
                            <label className="block text-gray-700 font-semibold mb-1">Registration Number:</label>
                            <input
                                type="text"
                                required
                                placeholder="registration number"
                                className="w-full border p-2 rounded"
                                value={form.registration_number}
                                onChange={(e) =>
                                    setForm({ ...form, registration_number: e.target.value })
                                }
                            />
                            <label className="block text-gray-700 font-semibold mb-1">Manufacturing Year:</label>
                            <input
                                type="text"
                                required
                                placeholder="manufacturing year"
                                className="w-full border p-2 rounded"
                                value={form.manufacturing_year}
                                onChange={(e) =>
                                    setForm({ ...form, manufacturing_year: e.target.value })
                                }
                            />
                            <label className="block text-gray-700 font-semibold mb-1">Availability Place:</label>
                            <input
                                type="text"
                                required
                                placeholder="availablity palce"
                                className="w-full border p-2 rounded"
                                value={form.place_of_availability}
                                onChange={(e) =>
                                    setForm({ ...form, place_of_availability: e.target.value })
                                }
                            />
                            <label className="block text-gray-700 font-semibold mb-1">Next Availabe Date:</label>
                            <input
                                type="datetime-local"
                                required
                                placeholder="next available date"
                                className="w-full border p-2 rounded"
                                value={form.next_available_date}
                                onChange={(e) =>
                                    setForm({ ...form, next_available_date: e.target.value })
                                }
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    className="bg-red-600 text-white px-4 py-2 rounded"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="bg-green-500 text-white px-4 py-2 rounded"
                                // onClick={handleSave}
                                >
                                    {isEdit ? "Update Vehicle" : "Add Vehicle"}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
export default VehicleManagement;

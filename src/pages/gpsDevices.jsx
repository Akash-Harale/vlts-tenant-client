import { React, useState, useEffect } from 'react'
import api from "../api/axiosInstance3005";
import { toast, Bounce } from "react-toastify";
const gpsDevices = ({ activeTab }) => {
    if (activeTab !== "gpsdevices") return null;
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [gps, setGps] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState({
        imei: "",
        serial_number: "",
        manufacturer: "",
        model: "",

    });
    const handleGpsDeviceSubmit = async (e) => {
        e.preventDefault();

        try {
            let response;

            // console.log("Submitting role:", form);

            if (isEdit) {
                response = await api.put(`/api/gps/${editId}`, form);
                await getGps();
            } else {
                response = await api.post("/api/gps", form);
                await getGps();
                //console.log(response)
            }

            if (response?.status === 200 || response?.status === 201) {
                toast.success(isEdit ? "GPS Device updated successfully!" : "GPS Device created successfully!");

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
    const getGps = async () => {

        try {
            const response = await api.get("api/gps");
            //console.log(response)
            const gps = response?.data?.data || response?.data;
            //console.log(users)
            setGps(gps);
            return gps;
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Error Fetching Data"
            );
            return null;
        }
    };
    useEffect(() => {
        getGps();
    }, []);
     const handleDeleteGps = async (id) => {
        console.log(id)
        const confirmDelete = window.confirm("Are you sure you want to delete?");

        if (!confirmDelete) return;
        try {
            const res = await api.delete(`api/gps/${id}`);

            setGps((prev) =>
                prev.filter(
                    (gps) =>

                        gps._id !== id
                )
            );
            toast.success(res.data.message || "Data deleted successfully!");

        } catch (error) {
            console.log(error);
        }
    };
    return (
        <>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">GPS Device Management</h2>

                <button
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
                    onClick={() => {
                        setShowModal(true);
                        setIsEdit(false);
                        //setForm({ name: "", scope: "" });
                    }}
                >
                    Add GPS Device
                </button>
            </div>
            <div className="p-4 bg-gray-100 min-h-screen">
                <div className="bg-white rounded-xl shadow-md overflow-hidden">

                    {/* Header */}
                    {/*<div className="flex justify-between items-center px-6 py-4 border-b">
                        <h2 className="text-lg font-semibold text-gray-700">
                            GPS Device Management
                        </h2>
                    </div>*/}

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm text-left">

                            {/* Head */}
                            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                                <tr>
                                    <th className="px-6 py-3">IMEI</th>
                                    <th className="px-6 py-3">Serial Number</th>
                                    <th className="px-6 py-3">Manufacturer</th>
                                    <th className="px-6 py-3">Model</th>
                                    <th className="px-6 py-3 text-center">Action</th>
                                </tr>
                            </thead>

                            {/* Body */}
                            <tbody className="divide-y">
                                {gps?.map?.((gps, index) => (
                                    <tr className="hover:bg-gray-50 transition">

                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {gps.imei}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {gps.serial_number}
                                        </td>

                                        {/* Manufacturer badge */}
                                        <td className="px-6 py-4">
                                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                                                {gps.manufacturer}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {gps.model}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex justify-center gap-2">

                                                {/* Edit */}
                                                <button
                                                    className="p-2 rounded-lg bg-yellow-100 text-yellow-600 hover:bg-yellow-200 transition"
                                                    onClick={() => {
                                                        setForm(gps)
                                                        setIsEdit(true);
                                                        setEditId(gps?._id)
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
                                                <button className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition" onClick={() => handleDeleteGps(gps._id)}>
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
            {/*  MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-opacity-40 flex justify-center items-center transform transition-transform duration-300 ease-out animate-slideDown">
                    <div className="bg-white p-6 rounded w-96 space-y-4">

                        <h2 className="text-lg font-bold">
                            {isEdit ? "Edit GPS Device" : "Add GPS Device"}
                        </h2>
                        <form className="space-y-4" onSubmit={handleGpsDeviceSubmit}>
                            <label className="block text-gray-700 font-semibold mb-1">Imei:</label>
                            <input
                                type="text" required
                                placeholder="Imei"
                                className="w-full border p-2 rounded"
                                value={form.imei}
                                onChange={(e) =>
                                    setForm({ ...form, imei: e.target.value })
                                }
                            />

                            <label className="block text-gray-700 font-semibold mb-1">Serial Number:</label>
                            <input
                                type="text"
                                required
                                placeholder="serial number"
                                className="w-full border p-2 rounded"
                                value={form.serial_number}
                                onChange={(e) =>
                                    setForm({ ...form, serial_number: e.target.value })
                                }
                            />
                            <label className="block text-gray-700 font-semibold mb-1">Manufacture:</label>
                            <input
                                type="text"
                                required
                                placeholder="manufacture"
                                className="w-full border p-2 rounded"
                                value={form.manufacturer}
                                onChange={(e) =>
                                    setForm({ ...form, manufacturer: e.target.value })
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
                                    {isEdit ? "Update GPS Device" : "Add GPS Device"}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
export default gpsDevices;

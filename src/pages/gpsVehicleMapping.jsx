// import React, { useState, useEffect } from "react";
// import { toast } from "react-toastify";
// import api from "../api/axiosInstance";

// export default function GpsVehicleMapping({ activeTab }) {
//     if (activeTab !== "gpsvehiclemapping") return null;

//     // ── State ────────────────────────────────────────────────
//     const [mappings, setMappings] = useState([]);
//     const [gpsDevices, setGpsDevices] = useState([]);
//     const [vehicles, setVehicles] = useState([]);
//     const [technicians, setTechnicians] = useState([]);
//     const [showModal, setShowModal] = useState(false);
//     const [isEdit, setIsEdit] = useState(false);
//     const [editId, setEditId] = useState(null);
//     const [loading, setLoading] = useState(false);

//     const emptyForm = {
//         gps_device_id: "",
//         vehicle_id: "",
//         technician_id: "",
//         installation_date: "",
//         installation_notes: "",
//     };
//     const [formData, setFormData] = useState({ ...emptyForm });

//     // ── Fetch dropdown data ──────────────────────────────────
//     const fetchDropdowns = async () => {
//         try {
//             const [gpsRes, vehicleRes, techRes] = await Promise.all([
//                 api.get("/api/gps-devices"),
//                 api.get("/api/vehicles"),
//                 api.get("/api/user"),
//             ]);

//             const gps = gpsRes?.data?.data || gpsRes?.data?.devices || gpsRes?.data || [];
//             const veh = vehicleRes?.data?.data || vehicleRes?.data?.vehicles || vehicleRes?.data || [];
//             const tech = techRes?.data?.users || techRes?.data?.data || techRes?.data || [];

//             setGpsDevices(Array.isArray(gps) ? gps : []);
//             setVehicles(Array.isArray(veh) ? veh : []);
//             setTechnicians(Array.isArray(tech) ? tech : []);
//         } catch (err) {
//             console.error("Dropdown fetch error:", err);
//         }
//     };

//     // ── GET all mappings ─────────────────────────────────────
//     const fetchMappings = async () => {
//         setLoading(true);
//         try {
//             const res = await api.get("/api/assignments/gps-vehicle");
//             const data = res?.data?.data || res?.data?.assignments || res?.data || [];
//             setMappings(Array.isArray(data) ? data : []);
//         } catch (err) {
//             toast.error(err?.response?.data?.message || "Error fetching mappings");
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchMappings();
//         fetchDropdowns();
//     }, []);

//     // ── POST / PUT ───────────────────────────────────────────
//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         try {
//             const payload = {
//                 gps_device_id: formData.gps_device_id,
//                 vehicle_id: formData.vehicle_id,
//                 technician_id: formData.technician_id,
//                 installation_date: formData.installation_date
//                     ? new Date(formData.installation_date).toISOString()
//                     : "",
//                 installation_notes: formData.installation_notes,
//             };

//             let response;
//             if (isEdit) {
//                 response = await api.put(`/api/assignments/gps-vehicle/${editId}`, payload);
//             } else {
//                 response = await api.post("/api/assignments/gps-vehicle", payload);
//             }

//             if (response?.status === 200 || response?.status === 201) {
//                 toast.success(isEdit ? "Mapping updated!" : "Mapping created!");
//                 await fetchMappings();
//                 closeModal();
//             }
//         } catch (err) {
//             toast.error(err?.response?.data?.message || "Submission failed!");
//         }
//     };

//     // ── DELETE ───────────────────────────────────────────────
//     const handleDelete = async (id) => {
//         if (!window.confirm("Are you sure you want to delete this mapping?")) return;
//         try {
//             const res = await api.delete(`/api/assignments/gps-vehicle/${id}`);
//             setMappings((prev) => prev.filter((m) => m._id !== id));
//             toast.success(res?.data?.message || "Mapping deleted!");
//         } catch (err) {
//             toast.error("Delete failed!");
//         }
//     };

//     // ── Edit — fill form ─────────────────────────────────────
//     const handleEdit = (mapping) => {
//         setFormData({
//             gps_device_id: mapping?.gps_device_id?._id || mapping?.gps_device_id || "",
//             vehicle_id: mapping?.vehicle_id?._id || mapping?.vehicle_id || "",
//             technician_id: mapping?.technician_id?._id || mapping?.technician_id || "",
//             installation_date: mapping?.installation_date
//                 ? mapping.installation_date.substring(0, 10)   // YYYY-MM-DD
//                 : "",
//             installation_notes: mapping?.installation_notes || "",
//         });
//         setEditId(mapping._id);
//         setIsEdit(true);
//         setShowModal(true);
//     };

//     // ── Close modal ──────────────────────────────────────────
//     const closeModal = () => {
//         setShowModal(false);
//         setIsEdit(false);
//         setEditId(null);
//         setFormData({ ...emptyForm });
//     };

//     // ── Helper: display name ─────────────────────────────────
//     const getGpsLabel = (id) => {
//         const d = gpsDevices.find((g) => g._id === (id?._id || id));
//         return d?.device_id || d?.imei || d?.name || id || "—";
//     };
//     const getVehicleLabel = (id) => {
//         const v = vehicles.find((v) => v._id === (id?._id || id));
//         return v?.vehicle_number || v?.registration_number || v?.name || id || "—";
//     };
//     const getTechnicianLabel = (id) => {
//         const t = technicians.find((t) => t._id === (id?._id || id));
//         return t?.employee_id?.name || t?.name || id || "—";
//     };

//     // ── Icons ────────────────────────────────────────────────
//     const EditIcon = () => (
//         <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
//             viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//             <path d="M12 20h9" />
//             <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
//         </svg>
//     );
//     const DeleteIcon = () => (
//         <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
//             viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//             <path d="M3 6h18" />
//             <path d="M8 6v14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" />
//             <path d="M10 11v6" /><path d="M14 11v6" />
//             <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
//         </svg>
//     );

//     return (
//         <div className="p-4 md:p-8">

//             {/* Header */}
//             <div className="flex items-center justify-between mb-6">
//                 <h2 className="text-xl font-semibold text-gray-800">GPS Vehicle Mapping</h2>
//                 <button
//                     onClick={() => { closeModal(); setShowModal(true); }}
//                     className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700
//                         transition text-sm font-medium">
//                     + Add Mapping
//                 </button>
//             </div>

//             {/* Table */}
//             <div className="bg-white rounded-xl shadow-md overflow-hidden">
//                 <div className="overflow-x-auto">
//                     <table className="min-w-full text-sm text-left">
//                         <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wide">
//                             <tr>
//                                 <th className="px-5 py-3 w-10">#</th>
//                                 <th className="px-5 py-3">GPS Device</th>
//                                 <th className="px-5 py-3">Vehicle</th>
//                                 <th className="px-5 py-3">Technician</th>
//                                 <th className="px-5 py-3">Installation Date</th>
//                                 <th className="px-5 py-3">Notes</th>
//                                 <th className="px-5 py-3 text-center">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody className="divide-y divide-gray-100">
//                             {loading ? (
//                                 <tr>
//                                     <td colSpan={7} className="py-16 text-center text-gray-400 text-sm">
//                                         Loading...
//                                     </td>
//                                 </tr>
//                             ) : mappings.length === 0 ? (
//                                 <tr>
//                                     <td colSpan={7} className="py-16 text-center text-gray-400 text-sm">
//                                         No mappings found
//                                     </td>
//                                 </tr>
//                             ) : (
//                                 mappings.map((m, index) => (
//                                     <tr key={m._id || index} className="hover:bg-gray-50 transition">
//                                         <td className="px-5 py-4 text-gray-400">{index + 1}</td>
//                                         <td className="px-5 py-4 font-medium text-gray-800">
//                                             <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
//                                                 {getGpsLabel(m.gps_device_id)}
//                                             </span>
//                                         </td>
//                                         <td className="px-5 py-4 text-gray-700">
//                                             <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
//                                                 {getVehicleLabel(m.vehicle_id)}
//                                             </span>
//                                         </td>
//                                         <td className="px-5 py-4 text-gray-600">
//                                             {getTechnicianLabel(m.technician_id)}
//                                         </td>
//                                         <td className="px-5 py-4 text-gray-600">
//                                             {m.installation_date
//                                                 ? new Date(m.installation_date).toLocaleDateString("en-IN")
//                                                 : "—"}
//                                         </td>
//                                         <td className="px-5 py-4 text-gray-500 max-w-[160px] truncate">
//                                             {m.installation_notes || "—"}
//                                         </td>
//                                         <td className="px-5 py-4">
//                                             <div className="flex justify-center gap-2">
//                                                 <button
//                                                     onClick={() => handleEdit(m)}
//                                                     className="p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition">
//                                                     <EditIcon />
//                                                 </button>
//                                                 <button
//                                                     onClick={() => handleDelete(m._id)}
//                                                     className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition">
//                                                     <DeleteIcon />
//                                                 </button>
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))
//                             )}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>

//             {/* ── MODAL ── */}
//             {showModal && (
//                 <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center
//                     justify-center z-50 px-4">
//                     <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh]
//                         overflow-y-auto shadow-2xl">

//                         {/* Modal header */}
//                         <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4
//                             flex items-center justify-between rounded-t-2xl z-10">
//                             <h3 className="text-base font-semibold text-gray-800">
//                                 {isEdit ? "Edit Mapping" : "Add GPS Vehicle Mapping"}
//                             </h3>
//                             <button onClick={closeModal}
//                                 className="w-8 h-8 flex items-center justify-center rounded-full
//                                     hover:bg-gray-100 text-gray-500 hover:text-gray-800 text-xl font-bold transition">
//                                 &times;
//                             </button>
//                         </div>

//                         {/* Form */}
//                         <form autoComplete="off" className="px-6 py-5 space-y-4" onSubmit={handleSubmit}>

//                             {/* GPS Device dropdown */}
//                             <div>
//                                 <label className="block text-xs font-semibold text-gray-600 mb-1">
//                                     GPS Device <span className="text-red-500">*</span>
//                                 </label>
//                                 <select
//                                     required
//                                     value={formData.gps_device_id}
//                                     onChange={(e) => setFormData({ ...formData, gps_device_id: e.target.value })}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
//                                         focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
//                                     <option value="">Select GPS Device</option>
//                                     {gpsDevices.map((g) => (
//                                         <option key={g._id} value={g._id}>
//                                             {g.device_id || g.imei || g.name || g._id}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Vehicle dropdown */}
//                             <div>
//                                 <label className="block text-xs font-semibold text-gray-600 mb-1">
//                                     Vehicle <span className="text-red-500">*</span>
//                                 </label>
//                                 <select
//                                     required
//                                     value={formData.vehicle_id}
//                                     onChange={(e) => setFormData({ ...formData, vehicle_id: e.target.value })}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
//                                         focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
//                                     <option value="">Select Vehicle</option>
//                                     {vehicles.map((v) => (
//                                         <option key={v._id} value={v._id}>
//                                             {v.vehicle_number || v.registration_number || v.name || v._id}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Technician dropdown */}
//                             <div>
//                                 <label className="block text-xs font-semibold text-gray-600 mb-1">
//                                     Technician <span className="text-red-500">*</span>
//                                 </label>
//                                 <select
//                                     required
//                                     value={formData.technician_id}
//                                     onChange={(e) => setFormData({ ...formData, technician_id: e.target.value })}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
//                                         focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white">
//                                     <option value="">Select Technician</option>
//                                     {technicians.map((t) => (
//                                         <option key={t._id} value={t._id}>
//                                             {t.employee_id?.name || t.name || t.email || t._id}
//                                         </option>
//                                     ))}
//                                 </select>
//                             </div>

//                             {/* Installation Date */}
//                             <div>
//                                 <label className="block text-xs font-semibold text-gray-600 mb-1">
//                                     Installation Date <span className="text-red-500">*</span>
//                                 </label>
//                                 <input
//                                     required
//                                     type="date"
//                                     value={formData.installation_date}
//                                     onChange={(e) => setFormData({ ...formData, installation_date: e.target.value })}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
//                                         focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
//                                 />
//                             </div>

//                             {/* Installation Notes */}
//                             <div>
//                                 <label className="block text-xs font-semibold text-gray-600 mb-1">
//                                     Installation Notes
//                                 </label>
//                                 <textarea
//                                     rows={3}
//                                     placeholder="e.g. Installed under dashboard"
//                                     value={formData.installation_notes}
//                                     onChange={(e) => setFormData({ ...formData, installation_notes: e.target.value })}
//                                     className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
//                                         focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
//                                 />
//                             </div>

//                             {/* Buttons */}
//                             <div className="flex gap-3 pt-1">
//                                 <button type="submit"
//                                     className="flex-1 bg-green-600 text-white py-2.5 rounded-lg
//                                         hover:bg-green-700 transition text-sm font-semibold">
//                                     {isEdit ? "Update Mapping" : "Add Mapping"}
//                                 </button>
//                                 <button type="button" onClick={closeModal}
//                                     className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg
//                                         hover:bg-gray-200 transition text-sm font-semibold">
//                                     Cancel
//                                 </button>
//                             </div>
//                         </form>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// }
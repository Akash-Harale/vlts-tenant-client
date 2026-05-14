import { useState, useEffect } from "react";
import AllocationForm from "./allocationFormGpsDropdown";

function GPSAllocation({ activeTab }) {
  const [selectedType, setSelectedType] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedGpsDevice, setSelectedGpsDevice] = useState("");
  const [notes, setNotes] = useState("");
  const [allocations, setAllocations] = useState([]);
  const [gpsDevices, setGpsDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const getToken = () => localStorage.getItem("accessToken");

  // ✅ Allocations fetch
  const fetchAllocations = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/gps-allocations`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      });
      const data = await res.json();
      if (data.success) setAllocations(data.allocations);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ GPS Devices fetch — sirf ACTIVE
  const fetchGpsDevices = async () => {
    try {
      const res = await fetch(`/api/gps`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      });
      const data = await res.json();
      setGpsDevices(data.filter((d) => d.status === "ACTIVE"));
    } catch (err) {
      console.error("GPS fetch error:", err);
    }
  };

  useEffect(() => {
    if (activeTab === "gpsallocation") {
      fetchAllocations();
      fetchGpsDevices();
    }
  }, [activeTab]);

  const handleSubmit = async () => {
    if (!selectedGpsDevice || !selectedType || !selectedUserId) {
      setMessage({ type: "error", text: "Sabhi fields fill karo." });
      return;
    }

    const body = {
      gps_device_id: selectedGpsDevice,
      allocated_to_type: selectedType === "sales" ? "SALESPERSON" : "TECHNICIAN",
      allocated_to_user_id: selectedUserId,
      notes: notes,
    };

    setSubmitLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/gps-allocations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "GPS successfully allocated!" });
        setSelectedType("");
        setSelectedUserId("");
        setSelectedGpsDevice("");
        setNotes("");
        fetchAllocations();
      } else {
        setMessage({
          type: "error",
          text: data.error || data.message || "Allocation failed.",
        });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error." });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (activeTab !== "gpsallocation") return null;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6 max-w-7xl mx-auto space-y-6">
        <h2 className="text-xl font-semibold text-gray-700">GPS Allocation</h2>

        {/* Radio Buttons */}
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="allocation"
              value="sales"
              checked={selectedType === "sales"}
              onChange={(e) => { setSelectedType(e.target.value); setSelectedUserId(""); }}
            />
            Sales Representative
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="allocation"
              value="technician"
              checked={selectedType === "technician"}
              onChange={(e) => { setSelectedType(e.target.value); setSelectedUserId(""); }}
            />
            Technician
          </label>
        </div>

        {/* User Dropdown */}
        <AllocationForm
          type={selectedType}
          selectedUserId={selectedUserId}
          setSelectedUserId={setSelectedUserId}
        />

        {/* GPS Device Dropdown */}
        {selectedType && (
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Select GPS Device
            </label>
            {gpsDevices.length === 0 ? (
              <p className="text-sm text-red-500">
                Koi ACTIVE GPS device available nahi hai.
              </p>
            ) : (
              <select
                value={selectedGpsDevice}
                onChange={(e) => setSelectedGpsDevice(e.target.value)}
                className="w-full border px-3 py-2 rounded-lg"
              >
                <option value="">-- Select GPS Device --</option>
                {gpsDevices.map((device) => (
                  <option key={device._id} value={device._id}>
                    {device.serial_number} | {device.model} | IMEI: {device.imei}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* Notes */}
        {selectedType && (
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Optional notes..."
              className="w-full border px-3 py-2 rounded-lg resize-none"
            />
          </div>
        )}

        {/* Message */}
        {message && (
          <div className={`text-sm px-4 py-2 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}>
            {message.text}
          </div>
        )}

        {/* Submit Button */}
        {selectedType && (
          <button
            onClick={handleSubmit}
            disabled={submitLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submitLoading ? "Allocating..." : "Allocate GPS"}
          </button>
        )}

        {/* Allocations Table */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">
            Allocation History
          </h3>
          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : allocations.length === 0 ? (
            <p className="text-sm text-gray-500">Koi allocation nahi mili.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border rounded-lg overflow-hidden">
                <thead className="bg-gray-100 text-gray-600">
                  <tr>
                    <th className="px-4 py-2 text-left">Device (IMEI)</th>
                    <th className="px-4 py-2 text-left">Type</th>
                    <th className="px-4 py-2 text-left">User</th>
                    <th className="px-4 py-2 text-left">Status</th>
                    <th className="px-4 py-2 text-left">Date</th>
                    <th className="px-4 py-2 text-left">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((alloc) => (
                    <tr key={alloc._id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-2">{alloc.gps_device_id?.imei || "—"}</td>
                      <td className="px-4 py-2">{alloc.allocated_to_type}</td>
                      <td className="px-4 py-2">{alloc.allocated_to_user_id?.email || "—"}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          alloc.status === "ALLOCATED"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        }`}>
                          {alloc.status}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        {new Date(alloc.allocated_date).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-4 py-2">{alloc.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GPSAllocation;
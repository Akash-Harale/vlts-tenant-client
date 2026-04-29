import { useState } from "react";
import AllocationForm from "./allocationFormGpsDropdown";

function GPSAllocation({activeTab}) {
    if (activeTab !== "gpsallocation") return null;
  const [selectedType, setSelectedType] = useState("");
  const [selectedGpsDevices, setSelectedGpsDevices] = useState([]);

  const gpsDevices = [
    "GPS-001",
    "GPS-002",
    "GPS-003",
    "GPS-004",
  ];

  const handleMultiSelect = (e) => {
    const options = Array.from(e.target.selectedOptions, (opt) => opt.value);
    setSelectedGpsDevices(options);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6 max-w-xl mx-auto">

        {/* Heading */}
        <h2 className="text-xl font-semibold mb-6 text-gray-700">
          GPS Allocation
        </h2>

        {/* Radio Buttons */}
        <div className="flex gap-6 mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="allocation"
              value="sales"
              checked={selectedType === "sales"}
              onChange={(e) => setSelectedType(e.target.value)}
            />
            Sales Representative
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="allocation"
              value="technician"
              checked={selectedType === "technician"}
              onChange={(e) => setSelectedType(e.target.value)}
            />
            Technician
          </label>
        </div>

        <AllocationForm type={selectedType} />
        {/* Multi-select GPS Devices */}
            <div>
              <label className="block mb-1 text-sm font-medium">
                Select GPS Devices
              </label>

              <select
                multiple
                value={selectedGpsDevices}
                onChange={handleMultiSelect}
                className="w-full border px-3 py-2 rounded-lg h-32"
              >
                {gpsDevices.map((device, i) => (
                  <option key={i} value={device}>
                    {device}
                  </option>
                ))}
              </select>

              {/* Selected Preview */}
              <div className="mt-2 text-sm text-gray-600">
                Selected: {selectedGpsDevices.join(", ") || "None"}
              </div>
            </div>
      </div>
    </div>
  );
}

export default GPSAllocation;
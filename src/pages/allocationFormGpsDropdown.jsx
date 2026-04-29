import { useState } from "react";
function AllocationForm({ type }) {
  const salesList = ["Sales A", "Sales B", "Sales C"];
  const technicianList = ["Tech 1", "Tech 2", "Tech 3"];
  

  if (!type) return null;

  return (
    <div className="mt-4">
      
      {/* Sales Dropdown */}
      {type === "sales" && (
        <div className="flex flex-col gap-2">
          <label className="text-gray-600 font-medium">
            Select Sales Representative
          </label>
          <select className="border px-4 py-2 rounded-lg">
            <option value="">Select Sales</option>
            {salesList.map((item, i) => (
              <option key={i}>{item}</option>
            ))}
          </select>
        </div>
      )}

      {/* Technician Dropdown */}
      {type === "technician" && (
        <div className="flex flex-col gap-2">
          <label className="text-gray-600 font-medium">
            Select Technician
          </label>
          <select className="border px-4 py-2 rounded-lg">
            <option value="">Select Technician</option>
            {technicianList.map((item, i) => (
              <option key={i}>{item}</option>
            ))}
          </select>
        </div>
      )}        
    </div>
    
  );
}

export default AllocationForm;
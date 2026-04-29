import { useState } from "react";

function GPSAllocationWizard() {
  const [step, setStep] = useState(1);

  const [client, setClient] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [gps, setGps] = useState("");
  const [type, setType] = useState(""); // sales or technician

  const clients = ["Client A", "Client B"];
  const vehicles = [
    { model: "Truck", reg: "33333333" },
    { model: "Car", reg: "44444444" },
  ];
  const gpsDevices = ["GPS-001", "GPS-002", "GPS-003"];

  return (
    <div className="p-6 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white rounded-xl shadow-md p-6 w-full max-w-xl">

        {/*  STEP INDICATOR */}
        <div className="flex items-center justify-between mb-8">

          {[1, 2, 3].map((s, i) => (
            <div key={s} className="flex items-center w-full">
              
              {/* Circle */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  step >= s ? "bg-blue-600" : "bg-gray-300"
                }`}
              >
                {s}
              </div>

              {/* Line */}
              {i !== 2 && (
                <div
                  className={`flex-1 h-1 mx-2 ${
                    step > s ? "bg-blue-600" : "bg-gray-300"
                  }`}
                ></div>
              )}
            </div>
          ))}

        </div>

        {/*  STEP 1 - CLIENT */}
        {step === 1 && (
          <div>
            <label className="font-medium">Select Client</label>
            <select
              className="w-full border px-3 py-2 rounded-lg mt-2"
              value={client}
              onChange={(e) => setClient(e.target.value)}
            >
              <option value="">Select Client</option>
              {clients.map((c, i) => (
                <option key={i}>{c}</option>
              ))}
            </select>

            <button
              disabled={!client}
              onClick={() => setStep(2)}
              className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg disabled:bg-gray-300"
            >
              Next
            </button>
          </div>
        )}

        {/*  STEP 2 - VEHICLE */}
        {step === 2 && (
          <div>
            <label className="font-medium">Select Vehicle</label>
            <select
              className="w-full border px-3 py-2 rounded-lg mt-2"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
            >
              <option value="">Select Vehicle</option>
              {vehicles.map((v, i) => (
                <option key={i} value={v.reg}>
                  {v.model} - {v.reg}
                </option>
              ))}
            </select>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setStep(1)}
                className="w-1/2 bg-gray-300 py-2 rounded-lg"
              >
                Back
              </button>

              <button
                disabled={!vehicle}
                onClick={() => setStep(3)}
                className="w-1/2 bg-blue-600 text-white py-2 rounded-lg disabled:bg-gray-300"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/*  STEP 3 - GPS + ROLE */}
        {step === 3 && (
          <div className="space-y-4">

            {/* GPS Dropdown */}
            <div>
              <label className="font-medium">Select GPS Device</label>
              <select
                className="w-full border px-3 py-2 rounded-lg mt-2"
                value={gps}
                onChange={(e) => setGps(e.target.value)}
              >
                <option value="">Select GPS</option>
                {gpsDevices.map((g, i) => (
                  <option key={i}>{g}</option>
                ))}
              </select>
            </div>

            {/* Role Selection appears AFTER GPS */}
            {gps && (
              <div className="space-y-3 mt-2">

                <p className="text-sm font-medium text-gray-600">
                  Assign To
                </p>

                {/* Sales */}
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="type"
                    value="sales"
                    onChange={(e) => setType(e.target.value)}
                  />
                  Sales Representative
                </label>

                {/* Technician */}
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="type"
                    value="technician"
                    onChange={(e) => setType(e.target.value)}
                  />
                  Technician
                </label>

                {/* Conditional dropdown */}
                {type === "sales" && (
                  <select className="w-full border px-3 py-2 rounded-lg mt-2">
                    <option>Select Sales Representative</option>
                    <option>Sales A</option>
                    <option>Sales B</option>
                  </select>
                )}

                {type === "technician" && (
                  <select className="w-full border px-3 py-2 rounded-lg mt-2">
                    <option>Select Technician</option>
                    <option>Tech A</option>
                    <option>Tech B</option>
                  </select>
                )}
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-2 pt-4">
              <button
                onClick={() => setStep(2)}
                className="w-1/2 bg-gray-300 py-2 rounded-lg"
              >
                Back
              </button>

              <button className="w-1/2 bg-green-600 text-white py-2 rounded-lg">
                Submit
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default GPSAllocationWizard;
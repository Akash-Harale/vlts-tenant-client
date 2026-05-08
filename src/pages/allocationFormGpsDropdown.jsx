function AllocationForm({ type, selectedUserId, setSelectedUserId }) {
  // ✅ JWT token se user info nikalo
  const getTokenUser = () => {
    try {
      const token = localStorage.getItem("accessToken");
      const payload = JSON.parse(atob(token.split(".")[1]));
      return {
        id: payload.id,
        name: payload.employee_id?.name || "Current User",
        email: payload.employee_id?.email || "",
      };
    } catch {
      return null;
    }
  };

  const tokenUser = getTokenUser();

  if (!type) return null;

  return (
    <div className="mt-2">
      {(type === "sales" || type === "technician") && (
        <div className="flex flex-col gap-2">
          <label className="text-gray-600 font-medium">
            {type === "sales" ? "Select Sales Representative" : "Select Technician"}
          </label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="border px-4 py-2 rounded-lg w-full"
          >
            <option value="">-- Select User --</option>
            {tokenUser && (
              <option value={tokenUser.id}>
                {tokenUser.name} — {tokenUser.email}
              </option>
            )}
          </select>
        </div>
      )}
    </div>
  );
}

export default AllocationForm;
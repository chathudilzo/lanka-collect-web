import React, { useState, useEffect } from "react";
import {
  getBranchCollectors,
  createCollector,
  getCollectorPerformance,
  getCenters,
} from "../services/api";
import useAuthStore from "../store/authStore";
import {
  Users,
  UserPlus,
  ArrowLeft,
  Target,
  FileText,
  Briefcase,
  Activity,
} from "lucide-react";

const CollectorsTab = () => {
  const branchId = useAuthStore((state) => state.user?.branchId);
  const [collectors, setCollectors] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCollector, setSelectedCollector] = useState(null);
  const [perfData, setPerfData] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    assignedCenters: [],
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [colRes, cenRes] = await Promise.all([
        getBranchCollectors(),
        getCenters(branchId),
      ]);
      setCollectors(colRes.data);
      setCenters(cenRes.data);
    } catch (err) {
      console.error("Failed to load initial data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCollector) {
      const fetchPerf = async () => {
        try {
          const res = await getCollectorPerformance(
            selectedCollector._id,
            selectedMonth,
            selectedYear,
          );
          setPerfData(res.data);
        } catch (err) {
          console.error("Failed to load performance");
        }
      };
      fetchPerf();
    }
  }, [selectedCollector, selectedMonth, selectedYear]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCollector(formData);
      alert("Collector created!");
      setShowCreateModal(false);
      fetchInitialData();
    } catch (err) {
      alert(err.response?.data?.message || "Creation failed");
    }
  };

  const formatLKR = (amount) => `Rs. ${(amount || 0).toLocaleString("en-IN")}`;

  if (selectedCollector && perfData) {
    const appSuccessRate =
      perfData.applications.total > 0
        ? Math.round(
            (perfData.applications.approved / perfData.applications.total) *
              100,
          )
        : 0;

    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const totalCollected = Object.values(perfData.monthlyCollections).reduce(
      (a, b) => a + b,
      0,
    );

    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedCollector(null)}
              className="p-2 hover:bg-gray-200 rounded-full transition"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                {selectedCollector.name}
              </h1>
              <p className="text-gray-500">
                {selectedCollector.email} • {selectedCollector.phone}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border p-2 rounded-lg"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  Month {i + 1}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="border p-2 rounded-lg"
            >
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border shadow-sm">
            <div className="text-blue-500 mb-2">
              <Activity size={24} />
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">
              Monthly Collection
            </p>
            <p className="text-2xl font-black text-gray-800">
              {formatLKR(totalCollected)}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm">
            <div className="text-green-500 mb-2">
              <FileText size={24} />
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">
              Application Quality
            </p>
            <p className="text-2xl font-black text-gray-800">
              {appSuccessRate}% Approved
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {perfData.applications.total} Total Leads
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm">
            <div className="text-purple-500 mb-2">
              <Briefcase size={24} />
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">
              Active Portfolio
            </p>
            <p className="text-2xl font-black text-gray-800">
              {perfData.portfolio.activeCount} Loans
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Value: {formatLKR(perfData.portfolio.totalValue)}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm border-orange-200 bg-orange-50">
            <div className="text-orange-500 mb-2">
              <Target size={24} />
            </div>
            <p className="text-sm text-gray-600 font-medium mb-1">
              Assigned Centers
            </p>
            <p className="text-2xl font-black text-gray-800">
              {selectedCollector.assignedCenters.length}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-bold text-gray-700">Daily Collection Log</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-white text-gray-500 border-b">
                  <th className="p-3">Day</th>
                  <th className="p-3">Total Collected</th>
                  <th className="p-3">Receipts Issued</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {daysArray.map((day) => {
                  const collected = perfData.monthlyCollections[day] || 0;
                  const recCount = perfData.receiptList.filter(
                    (r) => new Date(r.createdAt).getDate() === day,
                  ).length;
                  const isToday =
                    new Date().getDate() === day &&
                    selectedMonth == new Date().getMonth() + 1;

                  return (
                    <tr
                      key={day}
                      className={`border-b ${isToday ? "bg-blue-50" : ""}`}
                    >
                      <td className="p-3 font-medium">Day {day}</td>
                      <td className="p-3 font-bold text-green-600">
                        {collected > 0 ? formatLKR(collected) : "-"}
                      </td>
                      <td className="p-3 text-gray-500">{recCount}</td>
                      <td className="p-3">
                        {collected > 0 ? (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                            Active
                          </span>
                        ) : isToday ? (
                          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                            Today
                          </span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Field Team</h1>
          <p className="text-gray-500">
            Manage collectors and monitor performance.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2"
        >
          <UserPlus size={18} /> Add Collector
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p>Loading team...</p>
        ) : (
          collectors.map((col) => (
            <div
              key={col._id}
              onClick={() => setSelectedCollector(col)}
              className="bg-white p-6 rounded-xl shadow-sm border hover:border-blue-400 hover:shadow-md transition cursor-pointer"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xl">
                  {col.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    {col.name}
                  </h3>
                  <p className="text-xs text-gray-500 font-mono">{col.phone}</p>
                </div>
              </div>
              <div className="border-t pt-4 text-sm text-gray-600 flex justify-between">
                <span>Assigned Centers:</span>
                <span className="font-bold text-blue-600">
                  {col.assignedCenters.length}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Register New Collector
            </h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <input
                required
                type="text"
                placeholder="Full Name"
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full border p-2 rounded-lg"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full border p-2 rounded-lg"
              />
              <input
                required
                type="text"
                placeholder="Phone Number"
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full border p-2 rounded-lg"
              />
              <input
                required
                type="password"
                placeholder="Temporary Password"
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full border p-2 rounded-lg"
              />

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollectorsTab;

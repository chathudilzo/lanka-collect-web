import React, { useState, useEffect } from "react";
import { getCenters, createCenter, getBranchCustomers } from "../services/api";
import useAuthStore from "../store/authStore";
import Customer360Drawer from "../Components/CustomerDrawer";
import {
  MapPin,
  Users,
  Calendar,
  ArrowLeft,
  Plus,
  ChevronRight,
} from "lucide-react";

const CentersTab = () => {
  const branchId = useAuthStore((state) => state.user?.branchId);

  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCenter, setSelectedCenter] = useState(null);
  const [centerCustomers, setCenterCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  const [formData, setFormData] = useState({
    centerId: "",
    centerName: "",
    routeId: "",
    dayOfWeek: "Monday",
    meetingTime: "",
  });

  const fetchCenters = async () => {
    try {
      setLoading(true);
      const res = await getCenters(branchId);
      setCenters(res.data);
    } catch (err) {
      alert("Failed to load centers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (branchId) fetchCenters();
  }, [branchId]);

  useEffect(() => {
    const fetchCustomersForCenter = async () => {
      try {
        setLoadingCustomers(true);
        const res = await getBranchCustomers(
          "all",
          "",
          selectedCenter.centerId,
        );
        setCenterCustomers(res.data);
      } catch (err) {
        console.error("Failed to load center customers");
      } finally {
        setLoadingCustomers(false);
      }
    };

    if (selectedCenter) fetchCustomersForCenter();
  }, [selectedCenter]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      await createCenter(formData);
      alert("Center created successfully!");
      setShowCreateModal(false);
      setFormData({
        centerId: "",
        centerName: "",
        routeId: "",
        dayOfWeek: "Monday",
        meetingTime: "",
      });
      fetchCenters();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create center");
    }
  };

  const formatLKR = (amount) => `Rs. ${(amount || 0).toLocaleString("en-IN")}`;

  if (selectedCenter) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen relative">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => setSelectedCenter(null)}
            className="p-2 hover:bg-gray-200 rounded-full transition"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {selectedCenter.centerName}
            </h1>
            <p className="text-gray-500">
              Center ID: {selectedCenter.centerId} • Route:{" "}
              {selectedCenter.routeId}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border shadow-sm flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">
                Meeting Schedule
              </p>
              <p className="text-xl font-bold text-gray-800">
                {selectedCenter.dayOfWeek} at {selectedCenter.meetingTime}
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-lg text-green-600">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">
                Total Customers
              </p>
              <p className="text-xl font-bold text-gray-800">
                {centerCustomers.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h2 className="font-bold text-gray-700">Enrolled Customers</h2>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white text-gray-500 text-sm uppercase tracking-wider border-b">
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Phone</th>
                <th className="p-4 font-semibold">Credit Status</th>
                <th className="p-4 font-semibold text-right">View 360</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingCustomers ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    Loading customers...
                  </td>
                </tr>
              ) : centerCustomers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500">
                    No customers found in this center.
                  </td>
                </tr>
              ) : (
                centerCustomers.map((c) => (
                  <tr
                    key={c._id}
                    onClick={() => setSelectedCustomerId(c._id)}
                    className="hover:bg-blue-50 cursor-pointer transition group"
                  >
                    <td className="p-4 font-bold text-gray-800">
                      {c.fullName}{" "}
                      <span className="block text-xs font-normal text-gray-500">
                        {c.nic}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">{c.phone}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          c.creditStatus === "Good"
                            ? "bg-green-100 text-green-800"
                            : c.creditStatus === "AtRisk"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {c.creditStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <ChevronRight
                        size={20}
                        className="inline text-gray-400 group-hover:text-blue-600"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selectedCustomerId && (
          <Customer360Drawer
            customerId={selectedCustomerId}
            onClose={() => setSelectedCustomerId(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Branch Centers</h1>
          <p className="text-gray-500">
            Manage field collection points and routes.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition flex items-center gap-2"
        >
          <Plus size={18} /> New Center
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="p-10 text-gray-500 col-span-3 text-center">
            Loading centers...
          </p>
        ) : centers.length === 0 ? (
          <p className="p-10 text-gray-500 col-span-3 text-center">
            No centers found for this branch.
          </p>
        ) : (
          centers.map((center) => (
            <div
              key={center._id}
              onClick={() => setSelectedCenter(center)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-blue-400 hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-50 p-3 rounded-lg text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
                  <MapPin size={24} />
                </div>
                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded">
                  ROUTE: {center.routeId}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">
                {center.centerName}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                ID: {center.centerId}
              </p>
              <div className="border-t pt-4 flex justify-between text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Calendar size={16} /> {center.dayOfWeek}
                </span>
                <span className="font-medium">{center.meetingTime}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Create New Center
            </h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Center ID (e.g., C-RNP-001)
                </label>
                <input
                  required
                  type="text"
                  value={formData.centerId}
                  onChange={(e) =>
                    setFormData({ ...formData, centerId: e.target.value })
                  }
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location Name
                </label>
                <input
                  required
                  type="text"
                  value={formData.centerName}
                  onChange={(e) =>
                    setFormData({ ...formData, centerName: e.target.value })
                  }
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Route ID
                </label>
                <input
                  required
                  type="text"
                  value={formData.routeId}
                  onChange={(e) =>
                    setFormData({ ...formData, routeId: e.target.value })
                  }
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Meeting Day
                  </label>
                  <select
                    required
                    value={formData.dayOfWeek}
                    onChange={(e) =>
                      setFormData({ ...formData, dayOfWeek: e.target.value })
                    }
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  >
                    {[
                      "Monday",
                      "Tuesday",
                      "Wednesday",
                      "Thursday",
                      "Friday",
                      "Saturday",
                      "Sunday",
                    ].map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g., 09:00 AM"
                    value={formData.meetingTime}
                    onChange={(e) =>
                      setFormData({ ...formData, meetingTime: e.target.value })
                    }
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm"
                >
                  Save Center
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentersTab;

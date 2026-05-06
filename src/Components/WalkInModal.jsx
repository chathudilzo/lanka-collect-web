import React, { useState, useEffect } from "react";
import { XCircle, Upload } from "lucide-react";
import { getCenters, submitWalkInApplication } from "../services/api";
import useAuthStore from "../store/authStore";

const WalkInModal = ({ onClose, onSuccess }) => {
  const branchId = useAuthStore((state) => state.user?.branchId);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    nic: "",
    phone: "",
    address: "",
    gender: "Male",
    centerId: "",
    loanAmount: "",
    duration: "12",
  });

  const [files, setFiles] = useState({
    nicFront: null,
    nicBack: null,
    customerPhoto: null,
  });

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        const res = await getCenters(branchId);
        setCenters(res.data);
      } catch (err) {
        console.error("Failed to load centers");
      }
    };
    if (branchId) fetchCenters();
  }, [branchId]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.centerId) return alert("Please select a Center!");

    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    if (files.nicFront) data.append("nicFront", files.nicFront);
    if (files.nicBack) data.append("nicBack", files.nicBack);
    if (files.customerPhoto) data.append("customerPhoto", files.customerPhoto);

    try {
      setLoading(true);
      await submitWalkInApplication(data);
      alert("Application Submitted Successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to submit application");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-800">
            New Walk-In Application
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircle size={28} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-700 border-b pb-2">
                Personal Details
              </h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  name="fullName"
                  onChange={handleInputChange}
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    NIC
                  </label>
                  <input
                    required
                    type="text"
                    name="nic"
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    required
                    type="text"
                    name="phone"
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  required
                  name="address"
                  rows="2"
                  onChange={handleInputChange}
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assign Center
                  </label>
                  <select
                    required
                    name="centerId"
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Select Center --</option>
                    {centers.map((c) => (
                      <option key={c._id} value={c.centerId}>
                        {c.centerName} ({c.centerId})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loan Amount
                  </label>
                  <input
                    required
                    type="number"
                    name="loanAmount"
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration (Weeks)
                  </label>
                  <input
                    required
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-gray-700 border-b pb-2">
                Documents (Images)
              </h3>

              <div className="bg-gray-50 border border-dashed border-gray-300 p-4 rounded-lg text-center">
                <label className="cursor-pointer flex flex-col items-center">
                  <Upload size={24} className="text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-blue-600">
                    Upload Customer Photo
                  </span>
                  <input
                    type="file"
                    name="customerPhoto"
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
                {files.customerPhoto && (
                  <span className="text-xs text-green-600 mt-2 block">
                    Selected: {files.customerPhoto.name}
                  </span>
                )}
              </div>

              <div className="bg-gray-50 border border-dashed border-gray-300 p-4 rounded-lg text-center">
                <label className="cursor-pointer flex flex-col items-center">
                  <Upload size={24} className="text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-blue-600">
                    Upload NIC Front
                  </span>
                  <input
                    type="file"
                    name="nicFront"
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
                {files.nicFront && (
                  <span className="text-xs text-green-600 mt-2 block">
                    Selected: {files.nicFront.name}
                  </span>
                )}
              </div>

              <div className="bg-gray-50 border border-dashed border-gray-300 p-4 rounded-lg text-center">
                <label className="cursor-pointer flex flex-col items-center">
                  <Upload size={24} className="text-gray-400 mb-2" />
                  <span className="text-sm font-medium text-blue-600">
                    Upload NIC Back
                  </span>
                  <input
                    type="file"
                    name="nicBack"
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </label>
                {files.nicBack && (
                  <span className="text-xs text-green-600 mt-2 block">
                    Selected: {files.nicBack.name}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-4 justify-end border-t pt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WalkInModal;

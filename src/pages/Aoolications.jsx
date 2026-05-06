import React, { useState, useEffect } from "react";
import { getBranchApplications, reviewApplication } from "../services/api";
import { Search, Eye, CheckCircle, XCircle, Clock } from "lucide-react";
import WalkInModal from "../Components/WalkInModal";

const ApplicationsTab = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [showWalkIn, setShowWalkIn] = useState(false);

  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewNote, setReviewNote] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchApps = async () => {
    try {
      setLoading(true);
      const response = await getBranchApplications(
        filter === "all" ? "" : filter,
      );
      setApplications(response.data);
    } catch (error) {
      alert("Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [filter]);

  const handleReview = async (status) => {
    if (!selectedApp) return;

    try {
      setProcessing(true);
      await reviewApplication(selectedApp._id, status, reviewNote);
      alert(`Application successfully ${status}!`);

      setSelectedApp(null);
      setReviewNote("");
      fetchApps();
    } catch (error) {
      alert(error.response?.data?.message || "Error processing application");
    } finally {
      setProcessing(false);
    }
  };

  const filteredApps = applications.filter(
    (app) =>
      app.nic.includes(searchTerm) ||
      app.fullName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Loan Applications
          </h1>
          <p className="text-gray-500">
            Review and approve new customer loans.
          </p>
        </div>
        <button
          onClick={() => setShowWalkIn(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition"
        >
          + Walk-in Application
        </button>
      </div>
      {showWalkIn && (
        <WalkInModal
          onClose={() => setShowWalkIn(false)}
          onSuccess={() => {
            setShowWalkIn(false);
            fetchApps();
          }}
        />
      )}
      <div className="flex justify-between items-center bg-white p-4 rounded-t-xl border border-gray-100 border-b-0">
        <div className="flex gap-2">
          {["pending", "approved", "rejected", "all"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${
                filter === f
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search NIC or Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>
      </div>

      <div className="bg-white rounded-b-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading applications...
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider border-b">
                <th className="p-4 font-semibold">Applicant</th>
                <th className="p-4 font-semibold">NIC / Phone</th>
                <th className="p-4 font-semibold">Requested</th>
                <th className="p-4 font-semibold">Collector</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredApps.map((app) => (
                <tr key={app._id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div className="font-medium text-gray-800">
                      {app.fullName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-gray-800">{app.nic}</div>
                    <div className="text-gray-500 text-sm">{app.phone}</div>
                  </td>
                  <td className="p-4 font-bold text-gray-800">
                    Rs. {app.loanAmount.toLocaleString("en-IN")}
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    {app.collectorId?.name || "Unknown"}
                  </td>
                  <td className="p-4">
                    {app.status === "pending" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                        <Clock size={14} /> Pending
                      </span>
                    )}
                    {app.status === "approved" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle size={14} /> Approved
                      </span>
                    )}
                    {app.status === "rejected" && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        <XCircle size={14} /> Rejected
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setSelectedApp(app)}
                      className="text-blue-600 hover:bg-blue-50 p-2 rounded transition flex items-center gap-1 ml-auto"
                    >
                      <Eye size={18} /> Review
                    </button>
                  </td>
                </tr>
              ))}
              {filteredApps.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {selectedApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col md:flex-row">
            <div className="md:w-1/2 bg-gray-100 p-6 border-r">
              <h3 className="font-bold text-gray-700 mb-4 uppercase text-sm tracking-wider">
                Uploaded Documents
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">
                    Customer Photo
                  </p>
                  <img
                    src={selectedApp.customerPhoto}
                    alt="Customer"
                    className="w-32 h-32 object-cover rounded-lg border shadow-sm"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">
                    NIC Front
                  </p>
                  <img
                    src={selectedApp.nicFrontImage}
                    alt="NIC Front"
                    className="w-full h-48 object-cover rounded-lg border shadow-sm"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1">
                    NIC Back
                  </p>
                  <img
                    src={selectedApp.nicBackImage}
                    alt="NIC Back"
                    className="w-full h-48 object-cover rounded-lg border shadow-sm"
                  />
                </div>
              </div>
            </div>

            <div className="md:w-1/2 p-6 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {selectedApp.fullName}
                  </h2>
                  <p className="text-gray-500">{selectedApp.nic}</p>
                </div>
                <button
                  onClick={() => setSelectedApp(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle size={28} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <span className="block text-gray-500">Phone</span>
                  <span className="font-medium">{selectedApp.phone}</span>
                </div>
                <div>
                  <span className="block text-gray-500">Center ID</span>
                  <span className="font-medium">{selectedApp.centerId}</span>
                </div>
                <div className="col-span-2">
                  <span className="block text-gray-500">Address</span>
                  <span className="font-medium">{selectedApp.address}</span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-6">
                <span className="block text-blue-800 font-medium mb-1">
                  Requested Loan Amount
                </span>
                <span className="text-3xl font-black text-blue-900">
                  Rs. {selectedApp.loanAmount.toLocaleString("en-IN")}
                </span>
                <span className="block text-sm text-blue-700 mt-1">
                  {selectedApp.duration} Weeks Duration
                </span>
              </div>

              {selectedApp.status === "pending" ? (
                <div className="mt-auto space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Admin Review Note (Optional)
                    </label>
                    <textarea
                      className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      rows="2"
                      placeholder="Enter approval or rejection reasoning..."
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                    ></textarea>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleReview("rejected")}
                      disabled={processing}
                      className="flex-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 py-3 rounded-lg font-bold transition disabled:opacity-50"
                    >
                      Reject Application
                    </button>
                    <button
                      onClick={() => handleReview("approved")}
                      disabled={processing}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold shadow-md transition disabled:opacity-50"
                    >
                      {processing ? "Processing..." : "Approve & Issue Loan"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-auto bg-gray-50 p-4 rounded-lg border">
                  <h4 className="font-bold text-gray-700 mb-2">
                    Review Completed
                  </h4>
                  <p className="text-sm">
                    <span className="font-medium">Status:</span>{" "}
                    {selectedApp.status}
                  </p>
                  <p className="text-sm mt-1">
                    <span className="font-medium">Note:</span>{" "}
                    {selectedApp.reviewNote || "No note provided"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationsTab;

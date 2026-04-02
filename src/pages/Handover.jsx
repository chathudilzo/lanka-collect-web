import React, { useState, useEffect } from "react";
import { getBranchHandovers, verifyHandover } from "../services/api";
import { CheckCircle, Clock, XCircle, ShieldCheck } from "lucide-react";

const HandoverTab = () => {
  const [handovers, setHandovers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for handling the OTP input per row
  const [otpInputs, setOtpInputs] = useState({});
  const [processingId, setProcessingId] = useState(null);

  const fetchHandovers = async () => {
    try {
      setLoading(true);
      const response = await getBranchHandovers();
      setHandovers(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load handovers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHandovers();
  }, []);

  const handleOtpChange = (id, value) => {
    setOtpInputs((prev) => ({ ...prev, [id]: value }));
  };

  const handleVerify = async (handoverId) => {
    const code = otpInputs[handoverId];
    if (!code || code.length < 6)
      return alert("Please enter the full 6-digit code.");

    try {
      setProcessingId(handoverId);
      await verifyHandover({ handoverId, code });

      // Refresh the list to show it as verified
      alert("Successfully verified cash handover!");
      fetchHandovers();

      // Clear the input
      setOtpInputs((prev) => ({ ...prev, [handoverId]: "" }));
    } catch (err) {
      alert(
        err.response?.data?.message || "Verification failed. Check the OTP.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatLKR = (amount) => `Rs. ${(amount || 0).toLocaleString("en-IN")}`;

  if (loading)
    return <div className="p-10 text-gray-500">Loading handover queue...</div>;
  if (error) return <div className="p-10 text-red-500">{error}</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Cash Handovers</h1>
          <p className="text-gray-500 mt-1">
            Verify daily collections from your field staff.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider border-b">
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">Collector</th>
              <th className="p-4 font-semibold">Amount</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {handovers.map((h) => (
              <tr key={h._id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 text-gray-800">
                  {new Date(h.date).toLocaleDateString()}
                  <span className="block text-xs text-gray-400">
                    {new Date(h.date).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </td>
                <td className="p-4 font-medium text-gray-800">
                  {h.collectorId?.name || "Unknown"}
                  <span className="block text-xs text-gray-500">
                    ID: {h.handoverId}
                  </span>
                </td>
                <td className="p-4 font-black text-gray-800">
                  {formatLKR(h.totalAmount)}
                </td>
                <td className="p-4">
                  {h.status === "verified" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={14} /> Verified
                    </span>
                  ) : h.status === "pending" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      <Clock size={14} /> Pending Cash
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <XCircle size={14} /> Rejected
                    </span>
                  )}
                </td>
                <td className="p-4 text-right">
                  {h.status === "pending" ? (
                    <div className="flex justify-end gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        maxLength="6"
                        className="border border-gray-300 rounded px-3 py-1.5 w-32 text-center text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        value={otpInputs[h._id] || ""}
                        onChange={(e) => handleOtpChange(h._id, e.target.value)}
                      />
                      <button
                        onClick={() => handleVerify(h._id)}
                        disabled={processingId === h._id}
                        className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded text-sm font-medium transition flex items-center gap-2 ${
                          processingId === h._id
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        <ShieldCheck size={16} />
                        {processingId === h._id ? "Verifying..." : "Accept"}
                      </button>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm italic">
                      Cleared at{" "}
                      {new Date(h.verifiedAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </td>
              </tr>
            ))}

            {handovers.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-gray-500">
                  No handovers found for this branch.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HandoverTab;

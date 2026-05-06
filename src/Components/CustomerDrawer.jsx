import React, { useState, useEffect } from "react";
import { getCustomer360 } from "../services/api";
import {
  X,
  User,
  MapPin,
  Phone,
  CreditCard,
  Clock,
  Activity,
  FileText,
} from "lucide-react";
import LoanLedger from "./LoanLedger";

const Customer360Drawer = ({ customerId, onClose }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ledgerLoanId, setLedgerLoanId] = useState(null);
  useEffect(() => {
    const fetch360 = async () => {
      try {
        setLoading(true);
        const response = await getCustomer360(customerId);
        setData(response.data);
      } catch (error) {
        alert("Failed to load customer profile.");
        onClose();
      } finally {
        setLoading(false);
      }
    };
    if (customerId) fetch360();
  }, [customerId]);

  const formatLKR = (amount) => `Rs. ${(amount || 0).toLocaleString("en-IN")}`;

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose}></div>

      <div
        className={`fixed inset-y-0 right-0 w-full md:w-[500px] bg-white shadow-2xl z-50 transform transition-transform duration-300 flex flex-col`}
      >
        <div className="flex justify-between items-center p-6 border-b bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <User className="text-blue-600" /> Customer 360
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <X size={24} />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex justify-center items-center text-gray-500">
            Loading Profile...
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <div className="flex items-center gap-4">
              <img
                src={
                  data.profile.customerPhoto ||
                  "https://via.placeholder.com/150"
                }
                alt="Customer"
                className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
              />
              <div>
                <h3 className="text-2xl font-bold text-gray-800">
                  {data.profile.fullName}
                </h3>
                <p className="text-gray-500 text-sm font-medium">
                  {data.profile.nic}
                </p>
                <span
                  className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    data.profile.creditStatus === "Good"
                      ? "bg-green-100 text-green-800"
                      : data.profile.creditStatus === "AtRisk"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-red-100 text-red-800"
                  }`}
                >
                  {data.profile.creditStatus} Standing
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 bg-gray-50 p-4 rounded-xl border">
              <div className="flex items-center gap-2">
                <Phone size={16} className="text-gray-400" />{" "}
                {data.profile.phone}
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-gray-400" />{" "}
                {data.profile.centerId}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-800 uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                <Activity size={16} /> Current Active Loan
              </h4>
              {data.activeLoan ? (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                    {data.activeLoan.loanId}
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-blue-800 font-medium">
                      Total Payable
                    </p>
                    <p className="text-3xl font-black text-blue-900">
                      {formatLKR(data.activeLoan.totalPayable)}
                    </p>
                  </div>
                  <button
                    onClick={() => setLedgerLoanId(data.activeLoan.loanId)}
                    className="mt-4 w-full bg-white border border-blue-200 text-blue-700 py-2 rounded-lg font-bold text-sm hover:bg-blue-100 transition shadow-sm"
                  >
                    Open Full Loan Ledger
                  </button>
                </div>
              ) : (
                <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-5 text-center text-gray-500 text-sm">
                  No active loan currently.
                </div>
              )}
            </div>

            <div>
              <h4 className="font-bold text-gray-800 uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                <Clock size={16} /> Recent Payments
              </h4>
              <div className="space-y-3">
                {data.recentReceipts.length > 0 ? (
                  data.recentReceipts.map((receipt) => (
                    <div
                      key={receipt._id}
                      className="flex justify-between items-center bg-white border rounded-lg p-3 shadow-sm"
                    >
                      <div>
                        <p className="font-bold text-gray-800">
                          {formatLKR(receipt.totalReceived)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(receipt.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                          Paid
                        </span>
                        <p className="text-[10px] text-gray-400 mt-1">
                          by {receipt.collectorId?.name}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    No recent payments found.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-800 uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                <FileText size={16} /> Previous Loans
              </h4>
              <div className="space-y-2">
                {data.pastLoans.length > 0 ? (
                  data.pastLoans.map((loan) => (
                    <div
                      key={loan._id}
                      className="flex justify-between items-center bg-gray-50 border border-gray-100 rounded-lg p-3 hover:bg-gray-100 cursor-pointer transition"
                    >
                      <div>
                        <p className="font-bold text-sm text-gray-700">
                          {loan.loanId}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatLKR(loan.principalAmount)} • {loan.duration}{" "}
                          Weeks
                        </p>
                      </div>
                      <span
                        className={`text-xs font-bold px-2 py-1 rounded ${loan.status === "closed" ? "bg-gray-200 text-gray-600" : "bg-red-100 text-red-600"}`}
                      >
                        {loan.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic">
                    No previous loan history.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      {ledgerLoanId && (
        <LoanLedger
          loanId={ledgerLoanId}
          onBack={() => setLedgerLoanId(null)}
        />
      )}
    </>
  );
};

export default Customer360Drawer;

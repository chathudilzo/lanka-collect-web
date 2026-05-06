import React, { useState, useEffect } from "react";
import { getLoanDetails } from "../services/api";
import {
  ArrowLeft,
  Calendar,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
} from "lucide-react";

const LoanLedger = ({ loanId, onBack }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("schedule");

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        setLoading(true);
        const response = await getLoanDetails(loanId);
        setData(response.data);
      } catch (error) {
        alert("Failed to load loan ledger.");
        onBack();
      } finally {
        setLoading(false);
      }
    };
    if (loanId) fetchLedger();
  }, [loanId, onBack]);

  const formatLKR = (amount) => `Rs. ${(amount || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-50 z-[60] flex items-center justify-center">
        <p className="text-gray-500 font-medium">Loading ledger data...</p>
      </div>
    );
  }

  const { loan, customer, receipts } = data;

  const totalPaid = loan.schedule.reduce(
    (sum, inst) => sum + inst.paidAmount,
    0,
  );
  const totalPenalties = loan.schedule.reduce(
    (sum, inst) => sum + inst.penalty,
    0,
  );
  const progress = (totalPaid / loan.totalPayable) * 100;

  return (
    <div className="fixed inset-0 bg-gray-50 z-[60] overflow-y-auto flex flex-col">
      <div className="bg-white border-b px-6 py-4 sticky top-0 z-10 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Loan Ledger: {loan.loanId}
            </h1>
            <p className="text-sm text-gray-500">
              Customer:{" "}
              <span className="font-semibold text-gray-700">
                {customer.fullName}
              </span>
            </p>
          </div>
        </div>
        <span
          className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider ${
            loan.status === "closed"
              ? "bg-gray-200 text-gray-700"
              : loan.status === "approved" || loan.status === "disbursed"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
          }`}
        >
          {loan.status}
        </span>
      </div>

      <div className="p-6 max-w-6xl mx-auto w-full space-y-6 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium mb-1">
                Total Payable
              </p>
              <p className="text-2xl font-black text-gray-800">
                {formatLKR(loan.totalPayable)}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-gray-100 flex justify-between text-xs">
              <span className="text-gray-500">
                Principal:{" "}
                <span className="font-bold text-gray-700">
                  {formatLKR(loan.principalAmount)}
                </span>
              </span>
              <span className="text-gray-500">
                Interest:{" "}
                <span className="font-bold text-gray-700">
                  {formatLKR(loan.totalInterest)}
                </span>
              </span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm">
            <p className="text-sm text-gray-500 font-medium mb-1">Total Paid</p>
            <p className="text-2xl font-black text-green-600">
              {formatLKR(totalPaid)}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm">
            <p className="text-sm text-gray-500 font-medium mb-1">
              Remaining Balance
            </p>
            <p className="text-2xl font-black text-orange-600">
              {formatLKR(loan.totalPayable - totalPaid)}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border shadow-sm">
            <p className="text-sm text-gray-500 font-medium mb-1">
              Total Penalties
            </p>
            <p className="text-2xl font-black text-red-600">
              {formatLKR(totalPenalties)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex justify-between items-end mb-2">
            <span className="font-bold text-gray-700">Recovery Progress</span>
            <span className="font-bold text-blue-600">
              {progress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-1000"
              style={{ width: `${Math.min(progress, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="flex gap-4 border-b">
          <button
            onClick={() => setActiveTab("schedule")}
            className={`py-3 px-4 font-bold flex items-center gap-2 border-b-2 transition ${
              activeTab === "schedule"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <Calendar size={18} /> Installment Schedule
          </button>
          <button
            onClick={() => setActiveTab("receipts")}
            className={`py-3 px-4 font-bold flex items-center gap-2 border-b-2 transition ${
              activeTab === "receipts"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <FileText size={18} /> Receipt History
          </button>
        </div>

        {activeTab === "schedule" && (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b">
                  <th className="p-4 font-semibold">No.</th>
                  <th className="p-4 font-semibold">Due Date</th>
                  <th className="p-4 font-semibold text-right">Base Amount</th>
                  <th className="p-4 font-semibold text-right text-red-500">
                    Penalty
                  </th>
                  <th className="p-4 font-semibold text-right text-green-600">
                    Paid
                  </th>
                  <th className="p-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loan.schedule.map((inst) => {
                  const isOverdue =
                    new Date(inst.dueDate) < new Date() &&
                    inst.status !== "paid";
                  return (
                    <tr
                      key={inst._id}
                      className={`hover:bg-gray-50 ${isOverdue ? "bg-red-50/30" : ""}`}
                    >
                      <td className="p-4 font-medium text-gray-700">
                        {inst.installmentNo}
                      </td>
                      <td className="p-4">
                        <span
                          className={`font-medium ${isOverdue ? "text-red-600" : "text-gray-800"}`}
                        >
                          {new Date(inst.dueDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="p-4 text-right text-gray-800">
                        {formatLKR(inst.amountDue)}
                      </td>
                      <td className="p-4 text-right text-red-500">
                        {inst.penalty > 0 ? formatLKR(inst.penalty) : "-"}
                      </td>
                      <td className="p-4 text-right font-bold text-green-600">
                        {inst.paidAmount > 0 ? formatLKR(inst.paidAmount) : "-"}
                      </td>
                      <td className="p-4">
                        {inst.status === "paid" && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded">
                            <CheckCircle size={14} /> Paid
                          </span>
                        )}
                        {inst.status === "partial" && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded">
                            <Clock size={14} /> Partial
                          </span>
                        )}
                        {inst.status === "unpaid" && !isOverdue && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded">
                            Pending
                          </span>
                        )}
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-1 rounded">
                            <AlertCircle size={14} /> Overdue
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "receipts" && (
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            {receipts.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                No payments have been made on this loan yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b">
                    <th className="p-4 font-semibold">Date</th>
                    <th className="p-4 font-semibold">Receipt No.</th>
                    <th className="p-4 font-semibold text-right">Base Paid</th>
                    <th className="p-4 font-semibold text-right">
                      Penalty Paid
                    </th>
                    <th className="p-4 font-semibold text-right">
                      Total Received
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {receipts.map((rec) => (
                    <tr key={rec._id} className="hover:bg-gray-50">
                      <td className="p-4 text-gray-800 font-medium">
                        {new Date(rec.createdAt).toLocaleDateString()}
                        <span className="block text-xs text-gray-400">
                          {new Date(rec.createdAt).toLocaleTimeString()}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-sm text-gray-600">
                        {rec.receiptNo}
                      </td>
                      <td className="p-4 text-right text-gray-600">
                        {formatLKR(rec.amountPaid)}
                      </td>
                      <td className="p-4 text-right text-red-400">
                        {formatLKR(rec.panaltyPaid)}
                      </td>
                      <td className="p-4 text-right font-black text-green-600">
                        {formatLKR(rec.totalReceived)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanLedger;

import React, { useState, useEffect } from "react";
import { getBranchCustomers } from "../services/api"; // Make sure this is in your api.js
import Customer360Drawer from "../Components/CustomerDrawer"; // Import the drawer we just made
import { Search, ChevronRight } from "lucide-react";

const CustomersTab = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("active"); // 'active', 'inactive', 'blacklisted'
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchCustomers();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [activeTab, searchTerm]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await getBranchCustomers(activeTab, searchTerm);
      setCustomers(response.data);
    } catch (error) {
      console.error("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  const formatLKR = (amount) => `Rs. ${(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="p-6 bg-gray-50 min-h-screen relative">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Customer Directory</h1>
        <p className="text-gray-500">
          Manage and monitor your branch's client portfolio.
        </p>
      </div>

      <div className="flex justify-between items-center bg-white p-4 rounded-t-xl border border-gray-100 border-b-0">
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          {[
            { id: "active", label: "Active Loans" },
            { id: "inactive", label: "Settled / Inactive" },
            { id: "blacklisted", label: "Blacklisted" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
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
            placeholder="Search NIC, Name, Phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-72"
          />
        </div>
      </div>

      <div className="bg-white rounded-b-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider border-b">
              <th className="p-4 font-semibold">Customer</th>
              <th className="p-4 font-semibold">Contact & Location</th>
              <th className="p-4 font-semibold">Active Loan ID</th>
              <th className="p-4 font-semibold">Total Payable</th>
              <th className="p-4 font-semibold text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="p-10 text-center text-gray-500">
                  Loading directory...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-10 text-center text-gray-500">
                  No customers found for this filter.
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr
                  key={customer._id}
                  onClick={() => setSelectedCustomerId(customer._id)}
                  className="hover:bg-blue-50 cursor-pointer transition group"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          customer.customerPhoto ||
                          "https://via.placeholder.com/40"
                        }
                        alt=""
                        className="w-10 h-10 rounded-full object-cover border"
                      />
                      <div>
                        <div className="font-bold text-gray-800">
                          {customer.fullName}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">
                          {customer.nic}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm">
                    <div className="text-gray-800 font-medium">
                      {customer.phone}
                    </div>
                    <div className="text-gray-500">{customer.centerId}</div>
                  </td>
                  <td className="p-4">
                    {customer.activeLoanId ? (
                      <span className="font-mono text-sm text-blue-700 bg-blue-50 px-2 py-1 rounded border border-blue-100">
                        {customer.activeLoanId.loanId}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-sm italic">None</span>
                    )}
                  </td>
                  <td className="p-4 font-bold text-gray-800">
                    {customer.activeLoanId
                      ? formatLKR(customer.activeLoanId.totalPayable)
                      : "-"}
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-gray-400 group-hover:text-blue-600 transition p-2">
                      <ChevronRight size={20} />
                    </button>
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
};

export default CustomersTab;

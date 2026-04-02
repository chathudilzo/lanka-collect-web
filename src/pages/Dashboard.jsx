import React, { useState, useEffect } from "react";

import { getBranchSummary } from "../services/api";
import useAuthStore from "../store/authStore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AlertCircle, TrendingUp, Wallet, Activity } from "lucide-react";
const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await getBranchSummary();

        setSummary(response.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load dashboard data",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-gray-600">Loading branch statistics...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          <strong className="font-bold">Error! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      </div>
    );
  }

  const formatLKR = (amount) =>
    `Rs. ${(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
  const collectionProgress =
    summary?.expectedToday > 0
      ? (summary.collectedToday / summary.expectedToday) * 100
      : 0;
  const portfolioProgress =
    summary?.totalPortfolio > 0
      ? (summary.totalRecovered / summary.totalPortfolio) * 100
      : 0;
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Branch Overview</h1>
        <p className="text-gray-500 mt-1">Logged in as {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">
                Today's Collection
              </p>
              <h3 className="text-2xl font-black text-green-600">
                {formatLKR(summary?.collectedToday)}
              </h3>
            </div>
            <TrendingUp className="text-green-500" size={24} />
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{ width: `${Math.min(collectionProgress, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 text-right">
            Target: {formatLKR(summary?.expectedToday)}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">
                Recovered Funds
              </p>
              <h3 className="text-2xl font-black text-blue-600">
                {formatLKR(summary?.totalRecovered)}
              </h3>
            </div>
            <Wallet className="text-blue-500" size={24} />
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
            <div
              className="bg-blue-500 h-2 rounded-full"
              style={{ width: `${Math.min(portfolioProgress, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 text-right">
            Total Portfolio: {formatLKR(summary?.totalPortfolio)}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">
                Total Arrears (Overdue)
              </p>
              <h3 className="text-2xl font-black text-red-600">
                {formatLKR(summary?.totalArrears)}
              </h3>
            </div>
            <Activity className="text-red-500" size={24} />
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Funds at risk from missed installments.
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">
                Pending Approvals
              </p>
              <h3 className="text-2xl font-black text-orange-500">
                {summary?.pendingApplications}
              </h3>
            </div>
            <AlertCircle className="text-orange-500" size={24} />
          </div>
          <button className="mt-4 w-full bg-orange-100 text-orange-700 font-semibold py-2 rounded hover:bg-orange-200 transition">
            Review Applications
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-800 mb-6">
          7-Day Collection Trend
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary?.chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E7EB"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6B7280", fontSize: 12 }}
                tickFormatter={(value) => `Rs.${value / 1000}k`}
              />
              <Tooltip
                cursor={{ fill: "#F3F4F6" }}
                formatter={(value) => [formatLKR(value), "Collected"]}
                labelStyle={{ color: "#374151", fontWeight: "bold" }}
              />
              <Bar
                dataKey="amount"
                fill="#10B981"
                radius={[4, 4, 0, 0]}
                barSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

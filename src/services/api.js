import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);
export const loginAdmin = async (email, password) => {
  const response = await api.post("/users/login", { email, password });
  return response.data;
};

export const getBranches = async () => {
  const response = await api.get("/org/branches");
  return response.data;
};

export const getBranchSummary = async () => {
  const response = await api.get("/dashboard/branch-summary");
  return response.data;
};

export const getBranchHandovers = async () => {
  const response = await api.get("/collection/handovers/branch");
  return response.data;
};

export const verifyHandover = async (handoverId, code) => {
  const response = await api.post("/collection/handovers/branch/verify");
  return response.data;
};

export const getBranchApplications = async (status) => {
  const url = status
    ? `/application/branch?status=${status}`
    : `/application/branch`;
  const response = await api.get(url);
  return response.data;
};
export const reviewApplication = async (applicationId, status, reviewNote) => {
  const response = await api.patch(`/application/${applicationId}/review`, {
    status,
    reviewNote,
  });
  return response.data;
};

export const getCenters = async (branchId) => {
  const response = await api.get(`/org/centers/${branchId}`);
  return response.data;
};
export const submitWalkInApplication = async (formData) => {
  const response = await api.post("/application/walk-in", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};
export const getBranchCustomers = async (tab, search, centerId) => {
  const params = new URLSearchParams();
  if (tab) params.append("tab", tab);
  if (search) params.append("search", search);
  if (centerId) params.append("centerId", centerId); // <-- Add this

  const response = await api.get(`/customers/branch?${params.toString()}`);
  return response.data;
};

export const getCustomer360 = async (customerId) => {
  const response = await api.get(`/customers/360/${customerId}`);
  return response.data;
};
export const getLoanDetails = async (loanDbId) => {
  const response = await api.get(`/collection/loan/${loanDbId}`);
  return response.data;
};

export const createCenter = async (centerData) => {
  const response = await api.post("/org/centers", centerData);
  return response.data;
};
export const getBranchCollectors = async () => {
  const response = await api.get("/team/collectors");
  return response.data;
};

export const createCollector = async (data) => {
  const response = await api.post("/team/collectors", data);
  return response.data;
};

export const getCollectorPerformance = async (collectorId, month, year) => {
  const response = await api.get(
    `/team/collectors/${collectorId}/performance?month=${month}&year=${year}`,
  );
  return response.data;
};
export default api;

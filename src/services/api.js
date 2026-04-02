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
//
export default api;

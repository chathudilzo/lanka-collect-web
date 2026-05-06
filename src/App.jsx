import { useState } from "react";
import { loginAdmin } from "./services/api";
import {
  Navigate,
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import { useMutation } from "@tanstack/react-query";
import useAuthStore from "./store/authStore";
import Layout from "./Components/Layout";
import HandoverTab from "./pages/Handover";
import ApplicationsTab from "./pages/Aoolications";
import CustomersTab from "./pages/CustomersTab";
import CentersTab from "./pages/Centers";
import CollectorsTab from "./pages/CollectorsTab";

function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const loginMutation = useMutation({
    mutationFn: () => loginAdmin(email, password),
    onSuccess: (data) => {
      login(data.user, data.token);
      navigate("/dashboard");
    },
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    // setIsLoading(true);
    // setError("");

    // try {
    //   const data = await loginAdmin(email, password);
    //   console.log("login Success", data);

    //   localStorage.setItem("token", data.token);

    //   alert("Welcome to lanka collect pro");
    // } catch (error) {
    //   console.log(error);
    //   setError(error.response?.data?.message || "Failed to connect to server");
    // } finally {
    //   setIsLoading(false);
    // }
    loginMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl shadow-lg flex items-center justify-center">
            <span className="text-white text-2xl font-bold">LC</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Lanka Collect Pro
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Office Admin & Management Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-100">
          {loginMutation.isError && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4">
              <p className="text-sm text-red-700">
                {loginMutation.error.response?.data?.message || "Login failed."}
              </p>
            </div>
          )}
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Email address
              </label>
              <div className="mt-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="admin@finance.lk"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-slate-900"
                >
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a
                  href="#"
                  className="font-medium text-indigo-600 hover:text-indigo-500"
                >
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                {loginMutation.isPending ? "Signing in..." : "Sign in"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginScreen />} />

        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/handovers" element={<HandoverTab />} />
          <Route path="/applications" element={<ApplicationsTab />} />
          <Route path="/centers" element={<CentersTab />} />
          <Route path="/customers" element={<CustomersTab />} />
          <Route path="/collectors" element={<CollectorsTab />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

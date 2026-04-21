import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const DOMAIN = "@bvrithyderabad.edu.in";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }

    const fullEmail = email + DOMAIN;

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: fullEmail,
          password,
        }
      );

      console.log("LOGIN RESPONSE:", res.data);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("classId", res.data.classId);

      if (res.data.role === "faculty") {
        navigate("/faculty-dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }

    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);

      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("Login failed. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-96">
        
        <h2 className="text-3xl font-bold text-center mb-6">
          Login
        </h2>

        {/* Email */}
        <div className="flex mb-3">
          <input
            type="text"
            placeholder="21wh1a0401"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded-l outline-none focus:border-blue-500"
          />
          <span className="px-3 flex items-center bg-gray-200 border rounded-r text-sm">
            {DOMAIN}
          </span>
        </div>

        {/* Password */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-2 border rounded mb-3 outline-none focus:border-blue-500"
        />

        {error && (
          <p className="text-red-500 text-sm mb-2">{error}</p>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className={`w-full py-2 rounded text-white transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {loading && (
          <p className="text-center text-gray-500 text-sm mt-2">
            Please wait...
          </p>
        )}

        <p className="text-center mt-4 text-sm">
          Don’t have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer font-medium"
            onClick={() => navigate("/register")}
          >
            Register
          </span>
        </p>

      </div>
    </div>
  );
};

export default Login;
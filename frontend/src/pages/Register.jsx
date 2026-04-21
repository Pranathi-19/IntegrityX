import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const DOMAIN = "@bvrithyderabad.edu.in";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [classId, setClassId] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      if (!email || !password || !classId) {
        alert("Please fill all fields");
        return;
      }

      const fullEmail = email + DOMAIN;

      await axios.post("http://localhost:5000/api/auth/register", {
        email: fullEmail,
        password,
        role,
        classId,
      });

      alert("✅ Registered successfully!");
      navigate("/");

    } catch (err) {
      console.error(err);
      alert("❌ Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="w-[360px] bg-white p-6 rounded-xl shadow-md">

        <h2 className="text-xl font-bold text-center mb-5">
          Register
        </h2>

        {/* EMAIL GRID (FIXED DOMAIN ALIGNMENT) */}
        <div className="flex mb-3">

          <input
            type="text"
            placeholder="21wh1a0401"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-2/3 p-2 border border-gray-300 rounded-l-md outline-none focus:border-sky-500"
          />

          <div className="w-1/3 flex items-center justify-center text-xs bg-gray-100 border border-l-0 border-gray-300 rounded-r-md text-gray-600 px-2">
            {DOMAIN}
          </div>

        </div>

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md mb-3 outline-none focus:border-sky-500"
        />

        {/* ROLE */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md mb-3 outline-none focus:border-sky-500"
        >
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
        </select>

        {/* CLASS */}
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md mb-4 outline-none focus:border-sky-500"
        >
          <option value="">Select Class</option>
          <option value="CSE-A">CSE-A</option>
          <option value="CSE-B">CSE-B</option>
          <option value="CSE-C">CSE-C</option>
          <option value="CSE-D">CSE-D</option>
          <option value="CSE-E">CSE-E</option>
          <option value="CSE-F">CSE-F</option>
          <option value="ECE-A">ECE-A</option>
          <option value="ECE-B">ECE-B</option>
          <option value="AIML-A">AIML-A</option>
          <option value="AIML-B">AIML-B</option>
          <option value="EEE-A">EEE-A</option>
        </select>

        {/* BUTTON */}
        <button
          onClick={handleRegister}
          className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-md"
        >
          Register
        </button>

        {/* LOGIN LINK */}
        <p className="text-sm text-center mt-3">
          Already have an account?{" "}
          <span
            className="text-sky-600 cursor-pointer"
            onClick={() => navigate("/")}
          >
            Login
          </span>
        </p>

      </div>
    </div>
  );
}

export default Register;
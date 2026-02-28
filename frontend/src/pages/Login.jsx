import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {

    try {

      const res = await axios.post(
        "http://localhost:5000/api/login",
        { email, password }
      );

      localStorage.setItem("token", res.data.token);

      alert("Login Successful ✅");

      navigate("/notes");

    } catch (error) {

      alert("Invalid Credentials ❌");

    }

  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">

      <h1 className="text-3xl mb-6">Login</h1>

      <input
        type="email"
        placeholder="Email"
        className="border p-3 mb-3"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        className="border p-3 mb-3"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        onClick={handleLogin}
        className="bg-indigo-600 text-white px-6 py-2"
      >
        Login
      </button>
      <p className="text-sm mt-4 text-center">
  Don't have an account?{" "}
  <span
    onClick={() => navigate("/register")}
    className="text-indigo-600 cursor-pointer"
  >
    Register
  </span>
</p>

    </div>
  );
}
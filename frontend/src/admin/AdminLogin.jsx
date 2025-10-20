import { Link, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        "http://localhost:4001/api/v1/admin/login",
        { email, password },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log("Login successful", response.data);

      // ✅ Save user and token in localStorage
      localStorage.setItem(
        "admin",
        JSON.stringify({
          ...response.data.admin,
          token: response.data.token,
        })
      );

      toast.success("Login successful!");
      setErrorMessage("");

      // ✅ Check redirect query param (if came from /buy/:id)
      const redirect = new URLSearchParams(window.location.search).get(
        "redirect"
      );
      navigate(redirect || "/admin/dashboard");
    } catch (error) {
      if (error.response) {
        setErrorMessage(error.response.data.error || "Invalid credentials");
      } else {
        setErrorMessage("Something went wrong. Try again later!");
      }
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-r from-black to-blue-950 text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between py-6 px-10">
        <h1 className="text-2xl text-orange-500 font-bold">CourseHaven</h1>
        <div className="space-x-4">
          <Link
            to={"/courses"}
            className="bg-transparent text-white py-2 px-4 border border-white rounded hover:bg-white hover:text-black transition"
          >
            Join Now
          </Link>
          <Link
            to={"/admin/signup"}
            className="bg-transparent text-white py-2 px-4 border border-white rounded hover:bg-white hover:text-black transition"
          >
            Signup
          </Link>
        </div>
      </header>

      {/* Center Form */}
      <div className="flex-grow flex justify-center items-center ">
        <div className="bg-gray-900 p-8 rounded-lg shadow-lg w-[500px]">
          <h2 className="text-2xl font-bold mb-4 text-center">
            Welcome Back to <span className="text-orange-500">CourseHaven</span>
          </h2>
          <p className="text-center text-gray-400 mb-6">
            Login to access admin dashboard
          </p>

          <form onSubmit={handleLogin}>
            <div className="mb-5">
              <label htmlFor="email" className="text-gray-400 mb-2 block">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 border-gray-700 rounded-md bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Type your Email"
                required
              />

              <label
                htmlFor="password"
                className="text-gray-400 mb-2 block mt-4"
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border-gray-700 rounded-md bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Type your Password"
                required
              />
            </div>

            {errorMessage && (
              <p className="text-red-500 text-center mb-5">{errorMessage}</p>
            )}

            <button
              type="submit"
              className="w-full bg-orange-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition"
            >
              Login
            </button>
          </form>

          <p className="text-gray-400 text-center mt-4">
            Don’t have an account?{" "}
            <Link to="/signup" className="text-orange-500 hover:underline">
              Signup
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;

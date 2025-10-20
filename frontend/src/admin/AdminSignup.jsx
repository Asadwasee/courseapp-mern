import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

function AdminSignup() {
    const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await axios.post(
      "http://localhost:4001/api/v1/admin/signup",
      {
        firstName,
        lastName,
        email,
        password
      },
      {
        withCredentials: true,
        headers: { "Content-Type": "application/json" }
      }
    );

    console.log("Signup successful", response.data.user);
    toast.success("Signup successful!");
    navigate("/admin/login");

  } catch (error) {
    if (error.response) {
      setErrorMessage(error.response.data.error || "Signup failed");
      console.error("Error:", error.response.data);
    } else {
      setErrorMessage("Something went wrong. Please try again.");
      console.error("Error:", error);
    }
  }
};
  return (
    <div className="bg-gradient-to-r from-black to-blue-950 ">
      <div className="min-h-screen text-white container mx-auto px-26 ">
        {/* header */}
        <header className="flex items-center justify-between py-6 ">
          <div >
            <h1 className="text-2xl text-orange-500 font-bold">CourseHaven</h1>
          </div>
          <div className="space-x-4 ">
            <Link
              to={"/admin/login"}
              className="bg-transparent text-white py-2 px-4 border border-white rounded"
            >
              Login
            </Link>
            <Link
              to={"/courses"}
              className="bg-transparent text-white py-2 px-4 border border-white rounded"
            >
              Join now
            </Link>
          </div>
        </header>
        {/*Signup Form */}
        <div className="min-h-screen flex justify-center items-center bg-gradient-to-r from-black to-blue-950">
          <div className="bg-gray-900 p-8 rounded-lg shadow-lg w-[550px]">
            <h2 className="text-2xl font-bold mb-4 text-center">
              Welcome to <span className="text-orange-500">CourseHaven</span>
            </h2>

            <p className="text-center text-gray-400 mb-6">
              Just signup to mess with dashboard
            </p>

            <form onSubmit={handleSubmit}>
              <div className="mb-4 space-y-3">
                <div>
                  <label
                    htmlFor="firstname"
                    className="block text-gray-400 mb-1"
                  >
                    Firstname
                  </label>
                  <input
                    type="text"
                    id="firstname"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full p-3 border border-gray-700 rounded-md bg-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Type your Firstname"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastname"
                    className="block text-gray-400 mb-1"
                  >
                    Lastname
                  </label>
                  <input
                    type="text"
                    id="lastname"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full p-3 border border-gray-700 rounded-md bg-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Type your Lastname"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-gray-400 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                    className="w-full p-3 border border-gray-700 rounded-md bg-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Type your Email"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-gray-400 mb-1"
                  >
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                    className="w-full p-3 border border-gray-700 rounded-md bg-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Type your Password"
                  />
                </div>
              </div>
               {
                errorMessage && <div className="text-red-500 mb-4 text-center">{errorMessage}</div>
               }
              <button
                type="submit"
                className="w-full bg-orange-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition"
              >
                Signup
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminSignup
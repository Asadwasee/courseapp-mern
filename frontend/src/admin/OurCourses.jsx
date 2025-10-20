import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

function OurCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const admin = JSON.parse(localStorage.getItem("admin"));
  const token = admin?.token;

  useEffect(() => {
    if (!token) {
      toast.error("Please login to access this page");
      navigate("/admin/login");
    }
  }, [token, navigate]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get("http://localhost:4001/api/v1/course/courses", {
          withCredentials: true,
        });
        setCourses(response.data.courses);
        setLoading(false);
      } catch (error) {
        console.log("Error in fetchCourses", error);
      }
    };
    fetchCourses();
  }, []);

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(
        `http://localhost:4001/api/v1/course/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );
      toast.success(response.data.message);
      const updatedCourses = courses.filter((course) => course._id !== id);
      setCourses(updatedCourses);
    } catch (error) {
      console.log("Error in deleting course ", error);
      toast.error(error.response.data.error || "Error in deleting course");
    }
  };
  if (loading) {
    return <p className="text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="bg-gray-100 p-8 space-y-4">
      <h1 className="text-3xl font-bold text-center mb-8">Our Courses</h1>
      <Link
        className="bg-orange-400 py-2 px-4 rounded-lg text-white hover:bg-orange-950 duration-300"
        to={"/admin/dashboard"}
      >
        Go to dashboard
      </Link>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => {
          const discountPercentage = 10; // You can adjust it
          const originalPrice = Math.round(course.price / (1 - discountPercentage / 100));

          return (
            <div
              key={course._id}
              className="bg-white shadow-md rounded-lg p-4 hover:shadow-lg duration-300"
            >
              {/* Course Image */}
              <img
                src={course?.image?.url}
                alt={course.title}
                className="h-40 w-full object-contain rounded-t-lg" // fixed zoom
              />

              {/* Course Title */}
              <h2 className="text-xl font-semibold mt-4 text-gray-800">{course.title}</h2>

              {/* Course Description */}
              <p className="text-gray-600 mt-2 text-sm">
                {course.description.length > 200
                  ? `${course.description.slice(0, 200)}...`
                  : course.description}
              </p>

              {/* Course Price with Discount */}
              <div className="flex justify-between items-center mt-4 font-bold text-gray-800">
                <div>
                  <span className="text-green-700">RS {course.price}</span>{" "}
                  <span className="line-through text-gray-500 text-sm">RS {originalPrice}</span>
                </div>
                <div className="text-sm text-green-600">{discountPercentage}% off</div>
              </div>

              {/* Buttons */}
              <div className="flex justify-between">
                <Link
                  to={`/admin/update-course/${course._id}`}
                  className="bg-orange-500 text-white py-2 px-4 mt-4 rounded hover:bg-orange-700"
                >
                  Update
                </Link>
                <button
                  onClick={() => handleDelete(course._id)}
                  className="bg-red-500 text-white py-2 px-4 mt-4 rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OurCourses;

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaFacebookF } from "react-icons/fa";
import { FaInstagram } from "react-icons/fa";
import { FaLinkedinIn } from "react-icons/fa";
import { FaTwitter } from "react-icons/fa";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import axios from "axios"
import toast from "react-hot-toast";

function Home() {
  const [courses, setCourses] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogout = async () =>{
    try {
      const response = axios.get("http://localhost:4001/api/v1/user/logout", {withCredentials: true});
      toast.success((await response).data.message);
      setIsLoggedIn(false);
    } catch (error) {
      console.log("Error logging out", error);
      toast.error( error.response.data.error||"Error logging out");
      
    }
  }

  useEffect(() => {
    const fetchCourses = async () => {
    try {
      const response = await axios.get("http://localhost:4001/api/v1/course/courses",{withCredentials: true});
      console.log(response.data.courses);
      setCourses(response.data.courses);
      
    } catch (error) {
      console.log("Error fetching courses", error);
      
    }
    };
    fetchCourses();
  },[])
  var settings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    initialSlide: 0,
    autoplay: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 2,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          initialSlide: 2
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  };

  return (
    <div className="bg-gradient-to-r from-black to-blue-950 ">
      <div className="min-h-screen text-white container mx-auto px-26 ">
        {/* header */}
        <header className="flex items-center justify-between py-6 ">
          <div className="">
            <h1 className="text-2xl text-orange-500 font-bold">CourseHaven</h1>
          </div>
          <div className="space-x-4 ">
            {isLoggedIn ? (
              <button onClick={handleLogout}
              className="bg-transparent text-white py-2 px-4 border border-white rounded"
            >
              Logout
            </button>
           
            ):( <>
             <Link
              to={"/login"}
              className="bg-transparent text-white py-2 px-4 border border-white rounded"
            >
              Logout
            </Link>
             <Link
              to={"/signup"}
              className="bg-transparent text-white py-2 px-4 border border-white rounded"
            >
              Signup
            </Link>
            </>)}
          </div>
        </header>

        {/* main */}
        <section className="text-center py-20">
          <h1 className="text-4xl text-orange-500 font-semibold">
            CourseHaven
          </h1>
          <br />
          <p className="text-gray-500">
            Sharpen your skills with courses crafted by industry experts
          </p>
          <div className=" space-x-4 mt-8">
            <Link to={"/courses"} className="bg-green-500 text-white py-3 px-6 rounded font-semibold hover:bg-white duration-300 hover:text-black">
              Explore Courses
            </Link>
            <Link to={"*"} className="bg-white text-black py-3 px-6 rounded font-semibold hover:bg-green-500 duration-300 hover:text-white">
              Contact Video
            </Link>
          </div>
        </section>
        <section className="pb-20">
      <Slider {...settings}>
  {courses.map((course) => (
    <div key={course._id} className="p-4">
      <div className="bg-gray-900 rounded-2xl overflow-hidden shadow-md transition-transform duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl">
        
        {/* Image Section */}
        <div className="flex justify-center items-center h-40 bg-gray-800">
          <img
            src={course.image.url}
            alt={course.title}
            className="max-h-32 object-contain"
          />
        </div>

        {/* Content Section */}
        <div className="p-6 text-center space-y-3">
          <h3 className="text-xl font-semibold text-white">{course.title}</h3>
          <button className="bg-orange-500 text-white py-2 px-6 rounded-full hover:bg-blue-500 duration-300">
            Enroll Now
          </button>
        </div>
      </div>
    </div>
  ))}
</Slider>
        </section>
        
        <hr />
        {/* footer */}
        <footer className="py-12">
          <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 items-start gap-6 text-center md:text-left">
            {/* Left - Logo + Social */}
            <div>
              <h1 className="text-2xl text-orange-500 font-bold">
                CourseHeaven
              </h1>
              <p className="mb-3 mt-3 text-gray-300">Follow us</p>
              <div className="flex justify-center md:justify-start space-x-4 text-orange-500 text-lg">
                <FaFacebookF className="cursor-pointer hover:text-white transition" />
                <FaInstagram className="cursor-pointer hover:text-white transition" />
                <FaLinkedinIn className="cursor-pointer hover:text-white transition" />
                <FaTwitter className="cursor-pointer hover:text-white transition" />
              </div>
            </div>

            {/* Center */}
            <div>
              <h3 className="text-gray-300 mb-2">Connect with us</h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li className="hover:text-white cursor-pointer duration-300">
                  YouTube - Learn Coding
                </li>
                <li className="hover:text-white cursor-pointer duration-300">
                  Telegram - Learn Coding
                </li>
                <li className="hover:text-white cursor-pointer duration-300">
                  GitHub - Learn Coding
                </li>
              </ul>
            </div>

            {/* Right - Quick Links */}
            <div>
              <p className="text-gray-300 mb-2">Quick Links</p>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>
                  <a href="/about" className="hover:text-white duration-300">
                    About
                  </a>
                </li>
                <li>
                  <a href="/course" className="hover:text-white duration-300">
                    Courses
                  </a>
                </li>
                <li>
                  <a href="/contact" className="hover:text-white duration-300">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Home;

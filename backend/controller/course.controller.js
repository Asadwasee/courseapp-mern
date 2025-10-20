import { Course } from "../models/course.model.js";
import { v2 as cloudinary } from "cloudinary";
import { Purchase } from "../models/purchase.model.js";

export const createCourse = async (req, res) => {
  const adminId = req.adminId
  try {
    const { title, description, price } = req.body;

    if (!title || !description || !price) {
      return res.status(400).json({ error: "Please fill all the fields" });
    }

    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({ error: "Please upload a file" });
    }

    const { image } = req.files;

    // Allowed formats
    const allowedFormats = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedFormats.includes(image.mimetype)) {
      return res
        .status(400)
        .json({ error: "Invalid file format. Only PNG and JPG are allowed" });
    }

    // Cloudinary upload
    const cloud_response = await cloudinary.uploader.upload(image.tempFilePath);
    if (!cloud_response || cloud_response.error) {
      return res
        .status(400)
        .json({ error: "Error uploading file to cloudinary" });
    }

    // Save course
    const course = await Course.create({
      title,
      description,
      price,
      image: {
        public_id: cloud_response.public_id,
        url: cloud_response.secure_url,
      },
      creatorId:adminId
    });

    res.status(201).json({
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error creating course" });
  }
};

export const updateCourse = async (req, res) => {
  const adminId = req.adminId
  const { courseId } = req.params;
  const { title, description, price, image } = req.body;

  try {
    const courseSearch = await Course.findById(courseId);
    if (!courseSearch) {
      return res.status(404).json({ error: "Course not found" });
    }
    const course = await Course.findOneAndUpdate(
      {
      _id: courseId,
      creatorId: adminId,
      },
      {
        title,
        description,
        price,
        image: {
          public_id: image?.public_id || courseSearch.image?.public_id,
          url: image?.url || courseSearch.image?.url,
},

      },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({ error: "Can't update and create course by other admin" });
    }

    res.status(200).json({
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    console.log("Error updating course", error);
    res.status(500).json({ error: "Error updating course" });
  }
};

export const deleteCourse = async (req, res) => {
  const adminId = req.adminId
  const { courseId } = req.params;
  try {
    const course = await Course.findOneAndDelete({
      _id: courseId,
      creatorId: adminId,
    });
    if (!course) {
      return res.status(404).json({ error: "Can't delete course by other admin" });
    }
    res.status(200).json({
      message: "Course deleted successfully",
      course,
    });
  } catch (error) {
    console.log("Error deleting course", error);
    res.status(500).json({ error: "Error deleting course" });
  }
};

export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({});
    res.status(200).json({
      message: "Courses fetched successfully",
      courses
    });
  } catch (error) {
    console.log("Error getting courses", error);
    res.status(500).json({ error: "Error fetching courses" }); 
  }
};

export const courseDetails = async (req, res) => {
  const { courseId } = req.params;

  try {
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    // ✅ Ensure image object always exists
    if (!course.image) {
      course.image = {
        public_id: "default_image",
        url: "https://via.placeholder.com/400x250?text=No+Image+Available",
      };
    }

    res.status(200).json({
      message: "Course details fetched successfully",
      course,
    });
  } catch (error) {
    console.log("Error getting course details", error);
    res.status(500).json({ error: "Error fetching course details" });
  }
};

import Stripe from "stripe";
import config from "../config.js";

const stripe = new Stripe(config.STRIPE_SECRET_KEY);

export const buyCourse = async (req, res) => {
  const { userId } = req;
  const { courseId } = req.params;

  try {
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }

    const existingPurchase = await Purchase.findOne({ userId, courseId });
    if (existingPurchase) {
      return res.status(400).json({ error: "You have already purchased this course" });
    }

    // Stripe payment intent
    const amount = Math.round(course.price * 100); // convert to cents

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      payment_method_types: ["card"],
    });

    return res.status(200).json({
      message: "Course purchased successfully",
      course,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.log("error in course buying", error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};


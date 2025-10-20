import { User } from "../models/user.model.js";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config.js";
import { Purchase } from "../models/purchase.model.js";
import { Course } from "../models/course.model.js";

export const signup = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        // Validation using zod
        const userSchema = z.object({
            firstName: z.string().min(3, { message: "First name must be at least 3 characters long" }),
            lastName: z.string().min(3, { message: "Last name must be at least 3 characters long" }),
            email: z.string().email(),
            password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
        });

        const validatedData = userSchema.safeParse(req.body);
        if (!validatedData.success) {
            console.log("Validation errors:", validatedData.error.issues);
            return res.status(400).json({ error: validatedData.error.issues.map(err => err.message) });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            console.log("User already exists with email:", email);
            return res.status(400).json({ error: "User already exists" });
        }

        // Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({ firstName, lastName, email, password: hashPassword });
        await newUser.save();

        // 🔹 Debugging: New user saved
        console.log("New user saved:", newUser);

        // Response
        res.status(201).json({ 
            message: "User created successfully", 
            user: {
                //not required only check console message mein user signupin hua hai
                _id: newUser._id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email,
                // password intentionally removed from response
            }
        });

    } catch (error) {
        console.log("Error during signup:", error);
        res.status(500).json({ error: "Error creating user" });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email: email });

        // user null check pehle karo
        if (!user) {
            return res.status(403).json({ error: "Invalid email or password" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(403).json({ error: "Invalid email or password" });
        }

        // jwt token generate
        const token = jwt.sign(
            { id: user._id },
            config.JWT_USER_PASSWORD,
            { expiresIn: "1d" }
        );

        const cookieOptions = {
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        };
        res.cookie("token", token, cookieOptions);

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                // password intentionally removed
            }
        });
    } catch (error) {
        console.log("Error during login:", error);
        res.status(500).json({ error: "Error logging in" });
    }
};

export const logout = (req, res) => {
 try {
    if(!req.cookies.token) return res.status(404).json({error:"No token found, user not logged in"});
    res.clearCookie("token");
    res.status(200).json({ message: "Logout successful" });
 } catch (error) {
    console.log("Error during logout:", error);
    res.status(500).json({ error: "Error logging out" });
 }
};

export const purchases = async (req, res) => {
    const userId = req.userId;
    try {
        const purchased = await Purchase.find({userId})
        let purchasedCoursesId = [];
        for(let i=0; i<purchased.length; i++){
            purchasedCoursesId.push(purchased[i].courseId);
        }
        const courseData = await Course.find({_id: {$in: purchasedCoursesId},});
        res.status(200).json({purchased, courseData});
    } catch (error) {
        console.log("Error in getting purchases", error);
        res.status(500).json({ error: "Error getting purchases" });
        
    }
}
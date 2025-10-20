import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config.js";
import { Admin } from "../models/admin.model.js";

export const signup = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;

        // Validation using zod
        const adminSchema = z.object({
            firstName: z.string().min(3, { message: "First name must be at least 3 characters long" }),
            lastName: z.string().min(3, { message: "Last name must be at least 3 characters long" }),
            email: z.string().email(),
            password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
        });

        const validatedData = adminSchema.safeParse(req.body);
        if (!validatedData.success) {
            console.log("Validation errors:", validatedData.error.issues);
            return res.status(400).json({ error: validatedData.error.issues.map(err => err.message) });
        }

        // Check if user already exists
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            console.log("Admin already exists with email:", email);
            return res.status(400).json({ error: "Admin already exists" });
        }

        // Hash password
        const hashPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newAdmin = new Admin({ firstName, lastName, email, password: hashPassword });
        await newAdmin.save();

        // 🔹 Debugging: New user saved
        console.log("New user saved:", newAdmin);

        // Response
        res.status(201).json({ 
            message: "Admin created successfully", 
            user: {
                //not required only check console message mein user signupin hua hai
                _id: newAdmin._id,
                firstName: newAdmin.firstName,
                lastName: newAdmin.lastName,
                email: newAdmin.email,
                // password intentionally removed from response
            }
        });

    } catch (error) {
        console.log("Error during signup:", error);
        res.status(500).json({ error: "Error creating admin" });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const admin = await Admin.findOne({ email: email });

        // user null check pehle karo
        if (!admin) {
            return res.status(403).json({ error: "Invalid email or password" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, admin.password);

        if (!isPasswordCorrect) {
            return res.status(403).json({ error: "Invalid email or password" });
        }

        // jwt token generate
        const token = jwt.sign(
            { id: admin._id },
            config.JWT_ADMIN_PASSWORD,
            { expiresIn: "7d" }
        );

        const cookieOptions = {
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 day
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
        };
        res.cookie("token", token, cookieOptions);

        res.status(200).json({
            message: "Admin Login successful",
            token,
            admin: {
                _id: admin._id,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email,
                // password intentionally removed
            }
        });
    } catch (error) {
        console.log("Admin Error during login:", error);
        res.status(500).json({ error: "Admin Error logging in" });
    }
};

export const logout = (req, res) => {
 try {
    if(!req.cookies.token) return res.status(404).json({error:"No token found, admin not logged in"});
    res.clearCookie("token");
    res.status(200).json({ message: "Logout successful" });
 } catch (error) {
    console.log("Error during logout:", error);
    res.status(500).json({ error: "Error logging out" });
 }
};

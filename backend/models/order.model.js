import mongoose from "mongoose";
import { email } from "zod";

const orderSchema = new mongoose.Schema({
    email: String,
    userId: String,
    courseId: String,
    paymentId: String,
    amount: Number,
    status: String
});

export const Order = mongoose.model('Order', orderSchema);9
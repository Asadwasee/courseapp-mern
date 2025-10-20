import { Order } from "../models/order.model.js";
import { Purchase } from "../models/purchase.model.js";

export const orderData = async (req, res) => {
  const order = req.body;
  try {
    const orderInfo = await Order.create(order);
    console.log(orderInfo);

    if (orderInfo) {
      await Purchase.create({
        userId: orderInfo.userId,
        courseId: orderInfo.courseId,
      });
    }

    res.status(200).json({ message: "Order Details:", orderInfo });
  } catch (error) {
    console.log("Error in creating order", error);
    res.status(401).json({ error: "Error in creating order" });
  }
};

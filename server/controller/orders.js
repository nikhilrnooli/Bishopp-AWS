const orderModel = require("../models/orders");

class Order {
  // 📦 Get all orders (Admin use)
  async getAllOrders(req, res) {
    try {
      const Orders = await orderModel
        .find({})
        .populate("allProduct.id", "pName pImages pPrice")
        .populate("user", "name email")
        .sort({ _id: -1 });

      return res.status(200).json({ success: true, Orders });
    } catch (err) {
      console.error("❌ Error fetching all orders:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // 👤 Get orders for a specific user
  async getOrderByUser(req, res) {
    const { uId } = req.body;

    if (!uId) {
      return res.status(400).json({ success: false, message: "User ID required" });
    }

    try {
      const Order = await orderModel
        .find({ user: uId })
        .populate("allProduct.id", "pName pImages pPrice")
        .populate("user", "name email")
        .sort({ _id: -1 });

      return res.status(200).json({ success: true, Order });
    } catch (err) {
      console.error("❌ Error fetching user orders:", err);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // 🧾 Create a new order (called from frontend QR Payment)
async postCreateOrder(req, res) {
  try {
    let { allProduct, user, userId, amount, transactionId, address, phone } = req.body;

    // Accept either user or userId field from frontend
    const userField = user || userId || null;

    // Validate
    if (!allProduct || !userField || !amount || !transactionId || !address || !phone) {
      return res.status(400).json({
        error: "Missing required fields. Required: allProduct, user (or userId), amount, transactionId, address, phone"
      });
    }

    // Build order doc
    const newOrder = new orderModel({
      allProduct,
      user: userField,
      amount,
      transactionId,
      address,
      phone,
    });

    const saved = await newOrder.save();
    return res.status(201).json({ success: "Order created successfully", orderId: saved._id });
  } catch (err) {
    console.error("❌ Error creating order:", err);
    if (err && err.name === "ValidationError") {
      return res.status(400).json({ error: "Validation failed", details: err.errors });
    }
    return res.status(500).json({ error: "Server error while creating order" });
  }
}


  // 🔄 Update an order
  async postUpdateOrder(req, res) {
    const { oId, status } = req.body;

    if (!oId || !status) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    try {
      await orderModel.findByIdAndUpdate(oId, {
        status,
        updatedAt: Date.now(),
      });

      return res.status(200).json({ success: true, message: "Order updated successfully" });
    } catch (error) {
      console.error("❌ Error updating order:", error);
      return res.status(500).json({ success: false, message: "Update failed" });
    }
  }

  // 🗑️ Delete an order
  async postDeleteOrder(req, res) {
    const { oId } = req.body;

    if (!oId) {
      return res.status(400).json({ success: false, message: "Order ID required" });
    }

    try {
      await orderModel.findByIdAndDelete(oId);
      return res.status(200).json({ success: true, message: "Order deleted successfully" });
    } catch (error) {
      console.error("❌ Error deleting order:", error);
      return res.status(500).json({ success: false, message: "Delete failed" });
    }
  }
}

const ordersController = new Order();
module.exports = ordersController;

const express = require("express");
const router = express.Router();
const AWS = require("aws-sdk");
const QRCode = require("qrcode");
const orderModel = require("../models/orders");
require("dotenv").config();

// ✅ Configure AWS SNS
AWS.config.update({
  region: process.env.AWS_REGION || "ap-south-1",
});

const sns = new AWS.SNS();

// ✅ 1️⃣ Generate QR and return to frontend
router.post("/create-qr", async (req, res) => {
  try {
    const { amount, address, phone, userId, allProduct } = req.body;
    if (!amount) {
  return res.status(400).json({ error: "Amount is required" });
}


    const qrData = `Amount: ₹${amount}, User: ${userId}`;
    const qrImage = await QRCode.toDataURL(qrData);

    // Store temp order info in frontend; backend will save once verified
    return res.json({
      success: true,
      qrImage,
      message: "Scan the QR to complete payment",
    });
  } catch (err) {
    console.error("QR error:", err);
    res.status(500).json({ error: "QR generation failed" });
  }
});

// ✅ 2️⃣ Simulate payment verification + save order + send SNS email
router.post("/verify", async (req, res) => {
  try {
    const { userId, allProduct, amount, address, phone } = req.body;

    if (!userId || !amount || !address || !phone || !allProduct) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Dummy transaction ID
    const transactionId = "QR_" + Date.now();

    // Save order to MongoDB
    const newOrder = new orderModel({
      allProduct,
      user: userId,
      amount,
      transactionId,
      address,
      phone,
      status: "Processing",
    });

    await newOrder.save();

    // Send SNS email confirmation
    const params = {
      Message: `Your payment of ₹${amount} has been successfully processed.\nTransaction ID: ${transactionId}\nThank you for shopping at Bishopp!`,
      Subject: "Payment Confirmation - Bishopp",
      TopicArn: process.env.SNS_TOPIC_ARN,
    };

    try {
      await sns.publish(params).promise();
      console.log("SNS email sent ✅");
    } catch (snsErr) {
      console.error("SNS error:", snsErr);
    }

    return res.json({
      success: true,
      message: "Payment verified and order saved successfully",
      orderId: newOrder._id,
    });
  } catch (err) {
    console.error("Verify error:", err);
    res.status(500).json({ error: "Payment verification failed" });
  }
});

module.exports = router;

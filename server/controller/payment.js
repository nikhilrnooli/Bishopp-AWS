const express = require("express");
const router = express.Router();
const { generatePaymentQR } = require("../controller/qrPayment");

// POST route to generate QR code
router.post("/generate-qr", generatePaymentQR);

module.exports = router;

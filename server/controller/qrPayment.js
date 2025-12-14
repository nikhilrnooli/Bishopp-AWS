const QRCode = require("qrcode");

// Dummy QR generator for simulated payment
exports.generatePaymentQR = async (req, res) => {
  try {
    const { amount } = req.body; // get amount from frontend
    const upiLink = `upi://pay?pa=test@upi&pn=Bishopp&am=${amount}&cu=INR`;

    // Generate base64 QR image
    const qrImageData = await QRCode.toDataURL(upiLink);

    return res.status(200).json({
      success: true,
      qrImage: qrImageData,
      message: "QR generated successfully",
    });
  } catch (err) {
    console.error("QR Generation Error:", err);
    res.status(500).json({
      success: false,
      message: "QR generation failed",
    });
  }
};

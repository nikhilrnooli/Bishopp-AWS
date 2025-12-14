import React, { useState } from "react";
import axios from "axios";
import "./PaymentPage.css"; // 👈 create this file for styling

const apiURL = process.env.REACT_APP_API_URL;

const PaymentPage = () => {
  const [qrData, setQrData] = useState(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success
  const [message, setMessage] = useState("");
  const userId = JSON.parse(localStorage.getItem("jwt"))?.user?._id || "";

  const generateQR = async () => {
    if (!amount || !address || !phone) {
      alert("Please fill all fields");
      return;
    }

    setStatus("loading");
    try {
      const allProduct = JSON.parse(localStorage.getItem("cart")) || [];
      const res = await axios.post(`${apiURL}/api/payment/create-qr`, {
        amount,
        address,
        phone,
        userId,
        allProduct,
      });
      setQrData(res.data.qrImage);
      setStatus("idle");
    } catch (err) {
      console.error(err);
      setMessage("Error generating QR. Try again.");
      setStatus("idle");
    }
  };

  const verifyPayment = async () => {
    setStatus("loading");
    setMessage("Processing your payment...");

    // Fake delay for realism
    setTimeout(async () => {
      try {
        const allProduct = JSON.parse(localStorage.getItem("cart")) || [];
        const res = await axios.post(`${apiURL}/api/payment/verify`, {
          userId,
          allProduct,
          amount,
          address,
          phone,
        });

        if (res.data.success) {
          setStatus("success");
setMessage("Payment completed successfully 🎉");
setTimeout(() => {
  window.location.href = "/dashboard/user/orders"; // or your order history route
}, 3000);

          localStorage.removeItem("cart");
        } else {
          setStatus("idle");
          setMessage("Something went wrong, try again.");
        }
      } catch (err) {
        console.error(err);
        setStatus("idle");
        setMessage("Payment verification failed.");
      }
    }, 3000); // 3-second fake processing
  };

  return (
    <div className="payment-container">
      <h2 className="title">💳 Complete Your Payment</h2>

      {status === "idle" && !qrData && (
        <>
          <div className="form">
            <input
              type="text"
              placeholder="Enter Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <input
              type="text"
              placeholder="Enter Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              type="number"
              placeholder="Enter Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button onClick={generateQR}>Generate QR</button>
          </div>
        </>
      )}

      {qrData && status !== "success" && (
        <div className="qr-section">
          <h3>Scan this QR to Pay</h3>
          <img src={qrData} alt="QR" width="200" />
          <p>Once paid, click below:</p>
          <button onClick={verifyPayment}>I’ve Paid</button>
        </div>
      )}

      {status === "loading" && (
        <div className="loader">
          <div className="spinner"></div>
          <p>{message}</p>
        </div>
      )}

      {status === "success" && (
        <div className="success-section">
          <div className="checkmark">
            <div className="circle">
              <div className="tick"></div>
            </div>
          </div>
          <h3>{message}</h3>
          <p>Order saved and confirmation email sent ✅</p>
        </div>
      )}
    </div>
  );
};

export default PaymentPage;

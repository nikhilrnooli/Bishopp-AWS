import React, { Fragment, useEffect, useContext, useState } from "react";
import { useHistory } from "react-router-dom";
import { LayoutContext } from "../layout";
import { subTotal, quantity, totalCost } from "../partials/Mixins";
import { cartListProduct } from "../partials/FetchApi";
import axios from "axios";

const apiURL = process.env.REACT_APP_API_URL;

export const CheckoutComponent = () => {
  const history = useHistory();
  const { data, dispatch } = useContext(LayoutContext);

  const [qrCode, setQrCode] = useState(null);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentDone, setPaymentDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // 🧠 Fetch cart and generate QR when page loads
  useEffect(() => {
    async function fetchDataFn() {
      try {
        const cartData = await cartListProduct();
        dispatch({ type: "setCartProduct", payload: cartData });

        // ✅ Generate QR using backend route
        const res = await axios.post(`${apiURL}/api/payment/create-qr`, {
          amount: totalCost(cartData) || 0,
          address: "dummy address",
          phone: "0000000000",
          userId: "guest",
          allProduct: cartData,
        });

        if (res.data?.success) {
          setQrCode(res.data.qrImage);
        } else {
          console.error("QR generation failed:", res.data);
        }
      } catch (err) {
        console.error("Error loading checkout:", err);
      }
    }

    fetchDataFn();
  }, [dispatch]);

  // 💳 Handle payment and save order
  const handlePayment = async () => {
    // Validate address and phone
    if (!address || !phone) {
      alert("Please fill in address and phone before proceeding.");
      return;
    }

    const cart = data.cartProduct || [];
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // Get user ID from JWT in localStorage
    const jwtRaw = localStorage.getItem("jwt");
    let userId = null;
    try {
      userId = jwtRaw ? JSON.parse(jwtRaw).user._id : null;
    } catch (e) {
      console.warn("Invalid or missing JWT in localStorage");
    }

    if (!userId) {
      alert("You must be logged in to make a purchase.");
      return;
    }

    setLoading(true);

    setTimeout(async () => {
      try {
        const orderPayload = {
          allProduct: cart.map((p) => ({
            id: p._id,
            quantity: quantity(p._id),
          })),
          user: userId, // ✅ important field
          amount: totalCost(cart),
          address,
          phone,
          transactionId: "QR_" + Date.now(),
        };

        const res = await axios.post(`${apiURL}/api/order/create-order`, orderPayload);

        if (res.data?.success) {
          setPaymentDone(true);
          alert("✅ Payment Successful — Order saved successfully!");
          history.push("/user/orders");
        } else {
          alert("⚠️ Payment recorded, but order not saved. Check logs.");
          console.warn("Order response:", res.data);
        }
      } catch (err) {
        console.error("Order save failed:", err);
        alert("❌ Something went wrong while saving the order.");
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  // 🌀 Loading screen
  if (data.loading || loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <svg
          className="w-12 h-12 animate-spin text-gray-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          ></path>
        </svg>
        Please wait...
      </div>
    );
  }

  return (
    <Fragment>
      <section className="mx-4 mt-20 md:mx-12 md:mt-32 lg:mt-24">
        <div className="text-2xl mx-2">QR Payment Checkout</div>

        <div className="flex flex-col md:flex-row md:space-x-4 mt-6">
          {/* 🛒 Left: Products */}
          <div className="md:w-1/2">
            <CheckoutProducts products={data.cartProduct} />
          </div>

          {/* 💳 Right: Payment */}
          <div className="md:w-1/2 p-6 bg-gray-50 rounded-lg shadow-md text-center">
            <h2 className="text-xl font-semibold mb-3">
              Total: ₹{totalCost(data.cartProduct)}.00
            </h2>

            {/* Address + Phone */}
            <div className="flex flex-col mb-3">
              <input
                type="text"
                className="border p-2 mb-2"
                placeholder="Delivery Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <input
                type="number"
                className="border p-2"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {/* QR Display */}
            {qrCode ? (
              <div className="my-4">
                <p className="text-gray-700 mb-2">Scan to simulate payment:</p>
                <img
                  src={qrCode}
                  alt="QR Code"
                  className="w-48 h-48 mx-auto border"
                />
                <p className="text-sm text-gray-500 mt-1">
                  (Dummy UPI QR for testing)
                </p>
              </div>
            ) : (
              <p className="text-gray-500">Loading QR...</p>
            )}

            <button
              onClick={handlePayment}
              disabled={paymentDone}
              className={`mt-4 px-6 py-2 rounded text-white ${
                paymentDone ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {paymentDone ? "Paid ✅" : "I Paid"}
            </button>
          </div>
        </div>
      </section>
    </Fragment>
  );
};

// 🛍️ Product List Section
const CheckoutProducts = ({ products }) => {
  const history = useHistory();

  return (
    <Fragment>
      <div className="grid grid-cols-2 md:grid-cols-1">
        {(products || []).length > 0 ? (
          products.map((product, index) => {
            const img = product?.pImages?.[0] || "placeholder.jpg";
            return (
              <div
                key={index}
                className="col-span-1 m-2 md:py-6 md:border-t md:border-b md:my-2 md:mx-0 md:flex md:items-center md:justify-between"
              >
                <div className="md:flex md:items-center md:space-x-4">
                  <img
                    onClick={() => history.push(`/products/${product._id}`)}
                    className="cursor-pointer md:h-20 md:w-20 object-cover object-center"
                    src={`${apiURL}/uploads/products/${img}`}
                    alt={product?.pName || "product"}
                  />
                  <div className="text-lg md:ml-6 truncate">
                    {product?.pName || "Unknown Product"}
                  </div>
                  <div className="md:ml-6 font-semibold text-gray-600 text-sm">
                    Price: ₹{product?.pPrice || 0}.00
                  </div>
                  <div className="md:ml-6 font-semibold text-gray-600 text-sm">
                    Quantity: {quantity(product._id)}
                  </div>
                  <div className="font-semibold text-gray-600 text-sm">
                    Subtotal: ₹{subTotal(product._id, product.pPrice)}.00
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div>No products found for checkout</div>
        )}
      </div>
    </Fragment>
  );
};

export default CheckoutProducts;

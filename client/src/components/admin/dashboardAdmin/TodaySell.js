import React, { useEffect, useState } from "react";
import axios from "axios";
import moment from "moment";

const apiURL = process.env.REACT_APP_API_URL || "http://localhost:8080";

// Small helper to safely read nested product props
const safeProd = (product) => {
  const prod = product && product.id ? product.id : {};
  return {
    name: prod.pName || "Unknown Product",
    image: (prod.pImages && prod.pImages[0]) || "default.png",
    price: prod.pPrice || 0,
    qty: product && (product.quantity || product.quantitiy) ? (product.quantity || product.quantitiy) : 1,
  };
};

const TodayOrderTable = ({ orders }) => {
  return (
    <table className="table-auto w-full border">
      <thead>
        <tr>
          <th className="p-2 border">Product</th>
          <th className="p-2 border">Qty</th>
          <th className="p-2 border">Price</th>
          <th className="p-2 border">Total</th>
          <th className="p-2 border">Transaction</th>
          <th className="p-2 border">Created</th>
        </tr>
      </thead>
      <tbody>
        {orders && orders.length > 0 ? (
          orders.map((order, idx) => {
            // Each order may have multiple products; show first product row and then others
            return (
              <React.Fragment key={order._id || idx}>
                {order.allProduct && order.allProduct.length > 0 ? (
                  order.allProduct.map((p, i) => {
                    const { name, image, price, qty } = safeProd(p);
                    return (
                      <tr key={i} className="border-b">
                        <td className="p-2 flex items-center space-x-2">
                          <img
                            src={`${apiURL}/uploads/products/${image}`}
                            alt={name}
                            className="w-10 h-10 object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `${apiURL}/uploads/products/default.png`;
                            }}
                          />
                          <div>
                            <div className="font-medium">{name}</div>
                            <div className="text-xs text-gray-500">
                              {order.user && order.user.name
                                ? order.user.name
                                : "Guest"}
                            </div>
                          </div>
                        </td>
                        <td className="p-2 text-center">{qty}</td>
                        <td className="p-2 text-center">₹{price}.00</td>
                        <td className="p-2 text-center">₹{price * qty}.00</td>
                        <td className="p-2 text-center">
                          {order.transactionId || "—"}
                        </td>
                        <td className="p-2 text-center">
                          {moment(order.createdAt).format("lll")}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr key={"no-prod-" + idx} className="border-b">
                    <td className="p-2" colSpan="6">
                      <div className="text-sm text-gray-600">
                        No product info available for this order.
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })
        ) : (
          <tr>
            <td colSpan="6" className="p-4 text-center">
              No orders found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

const TodaySell = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true; // avoid setState after unmount

    const fetchTodayOrders = async () => {
      try {
        const res = await axios.post(`${apiURL}/api/order/get-all-orders`); // adapt if your endpoint differs
        if (!mounted) return;
        if (res && res.data && res.data.Orders) {
          setOrders(res.data.Orders);
        } else if (res && res.data && res.data.Order) {
          // defense for different response shape
          setOrders(res.data.Order);
        } else {
          setOrders([]);
        }
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        if (mounted) setOrders([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchTodayOrders();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Today's Sales</h2>
      {loading ? (
        <div className="py-8 text-center">Loading...</div>
      ) : (
        <TodayOrderTable orders={orders} />
      )}
    </div>
  );
};

export default TodaySell;

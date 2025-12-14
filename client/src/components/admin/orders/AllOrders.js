import React, { Fragment, useContext, useEffect } from "react";
import moment from "moment";

import { OrderContext } from "./index";
import { fetchData, editOrderReq, deleteOrderReq } from "./Actions";

const apiURL = process.env.REACT_APP_API_URL;

const AllCategory = () => {
  const { data, dispatch } = useContext(OrderContext);
  const { orders, loading } = data;

  useEffect(() => {
    fetchData(dispatch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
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
      </div>
    );
  }

  return (
    <Fragment>
      <div className="col-span-1 overflow-auto bg-white shadow-lg p-4">
        <table className="table-auto border w-full my-2">
          <thead>
            <tr>
              <th className="px-4 py-2 border">Products</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Total</th>
              <th className="px-4 py-2 border">Transaction Id</th>
              <th className="px-4 py-2 border">Customer</th>
              <th className="px-4 py-2 border">Email</th>
              <th className="px-4 py-2 border">Phone</th>
              <th className="px-4 py-2 border">Address</th>
              <th className="px-4 py-2 border">Created at</th>
              <th className="px-4 py-2 border">Updated at</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>

          <tbody>
            {(orders || []).length > 0 ? (
              orders.map((item, i) => (
                <CategoryTable
                  key={i}
                  order={item}
                  editOrder={(oId, type, status) =>
                    editOrderReq(oId, type, status, dispatch)
                  }
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan="12"
                  className="text-xl text-center font-semibold py-8"
                >
                  No order found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="text-sm text-gray-600 mt-2">
          Total {orders ? orders.length : 0} order
          {orders?.length === 1 ? "" : "s"} found
        </div>
      </div>
    </Fragment>
  );
};

/* Single Order Row Component */
const CategoryTable = ({ order, editOrder }) => {
  const { dispatch } = useContext(OrderContext);

  return (
    <Fragment>
      <tr className="border-b">
        {/* 🛒 Product list */}
        <td className="w-48 hover:bg-gray-200 p-2 flex flex-col space-y-1">
          {(order?.allProduct || []).map((product, i) => {
            const prod = product?.id || {};
            const img = prod?.pImages?.[0] || "placeholder.jpg";
            const prodName = prod?.pName || "Unnamed Product";
            const qty = product?.quantity || product?.quantitiy || 1;

            return (
              <span className="block flex items-center space-x-2" key={i}>
                <img
                  className="w-8 h-8 object-cover object-center rounded"
                  src={`${apiURL}/uploads/products/${img}`}
                  alt={prodName}
                />
                <span>{prodName}</span>
                <span>{qty}x</span>
              </span>
            );
          })}
        </td>

        {/* 🧾 Status */}
        <td className="hover:bg-gray-200 p-2 text-center cursor-default">
          <span
            className={`block rounded-full text-center text-xs px-2 font-semibold ${
              order.status === "Not processed"
                ? "text-red-600"
                : order.status === "Processing"
                ? "text-yellow-600"
                : order.status === "Shipped"
                ? "text-blue-600"
                : order.status === "Delivered"
                ? "text-green-600"
                : "text-gray-600"
            }`}
          >
            {order.status || "Pending"}
          </span>
        </td>

        {/* 💰 Order details */}
        <td className="hover:bg-gray-200 p-2 text-center">
          ₹{order?.amount || 0}.00
        </td>
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.transactionId || "N/A"}
        </td>

        {/* 👤 Customer info */}
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.user?.name || "Guest"}
        </td>
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.user?.email || "N/A"}
        </td>
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.phone || "N/A"}
        </td>
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.address || "N/A"}
        </td>

        {/* ⏰ Dates */}
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.createdAt ? moment(order.createdAt).format("lll") : "—"}
        </td>
        <td className="hover:bg-gray-200 p-2 text-center">
          {order?.updatedAt ? moment(order.updatedAt).format("lll") : "—"}
        </td>

        {/* 🛠️ Actions */}
        <td className="p-2 flex items-center justify-center space-x-2">
          <span
            onClick={() => editOrder(order._id, true, order.status)}
            className="cursor-pointer hover:bg-gray-200 rounded-lg p-2"
            title="Edit Order"
          >
            <svg
              className="w-6 h-6 fill-current text-green-500"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
              <path
                fillRule="evenodd"
                d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                clipRule="evenodd"
              />
            </svg>
          </span>

          <span
            onClick={() => deleteOrderReq(order._id, dispatch)}
            className="cursor-pointer hover:bg-gray-200 rounded-lg p-2"
            title="Delete Order"
          >
            <svg
              className="w-6 h-6 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </span>
        </td>
      </tr>
    </Fragment>
  );
};

export default AllCategory;

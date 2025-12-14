import axios from "axios";
const apiURL = process.env.REACT_APP_API_URL;

const getToken = () => {
  const jwt = localStorage.getItem("jwt");
  return jwt ? JSON.parse(jwt).token : null;
};

const Headers = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

export const getAllOrder = async () => {
  try {
    const res = await axios.get(`${apiURL}/api/order/get-all-orders`, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const editOrder = async (oId, status) => {
  try {
    const res = await axios.post(`${apiURL}/api/order/update-order`, { oId, status }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const deleteOrder = async (oId) => {
  try {
    const res = await axios.post(`${apiURL}/api/order/delete-order`, { oId }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

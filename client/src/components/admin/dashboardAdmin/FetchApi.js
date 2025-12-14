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

export const DashboardData = async () => {
  try {
    const res = await axios.post(`${apiURL}/api/customize/dashboard-data`, {}, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const getSliderImages = async () => {
  try {
    const res = await axios.get(`${apiURL}/api/customize/get-slide-image`, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const postUploadImage = async (formData) => {
  try {
    const res = await axios.post(`${apiURL}/api/customize/upload-slide-image`, formData, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const postDeleteImage = async (id) => {
  try {
    const res = await axios.post(`${apiURL}/api/customize/delete-slide-image`, { id }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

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

export const getAllCategory = async () => {
  try {
    const res = await axios.get(`${apiURL}/api/category/all-category`, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const createCategory = async ({ cName, cImage, cDescription, cStatus }) => {
  const formData = new FormData();
  formData.append("cImage", cImage);
  formData.append("cName", cName);
  formData.append("cDescription", cDescription);
  formData.append("cStatus", cStatus);

  try {
    const res = await axios.post(`${apiURL}/api/category/add-category`, formData, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const editCategory = async (cId, des, status) => {
  try {
    const res = await axios.post(`${apiURL}/api/category/edit-category`, { cId, cDescription: des, cStatus: status }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const deleteCategory = async (cId) => {
  try {
    const res = await axios.post(`${apiURL}/api/category/delete-category`, { cId }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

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

export const getAllProduct = async () => {
  try {
    const res = await axios.get(`${apiURL}/api/product/all-product`, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const createProduct = async ({
  pName,
  pDescription,
  pImage,
  pStatus,
  pCategory,
  pQuantity,
  pPrice,
  pOffer,
}) => {
  const formData = new FormData();
  for (const file of pImage) formData.append("pImage", file);
  formData.append("pName", pName);
  formData.append("pDescription", pDescription);
  formData.append("pStatus", pStatus);
  formData.append("pCategory", pCategory);
  formData.append("pQuantity", pQuantity);
  formData.append("pPrice", pPrice);
  formData.append("pOffer", pOffer);

  try {
    const res = await axios.post(`${apiURL}/api/product/add-product`, formData, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const editProduct = async (product) => {
  const formData = new FormData();
  if (product.pEditImages) {
    for (const file of product.pEditImages) formData.append("pEditImages", file);
  }

  formData.append("pId", product.pId);
  formData.append("pName", product.pName);
  formData.append("pDescription", product.pDescription);
  formData.append("pStatus", product.pStatus);
  formData.append("pCategory", product.pCategory._id);
  formData.append("pQuantity", product.pQuantity);
  formData.append("pPrice", product.pPrice);
  formData.append("pOffer", product.pOffer);
  formData.append("pImages", product.pImages);

  try {
    const res = await axios.post(`${apiURL}/api/product/edit-product`, formData, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const deleteProduct = async (pId) => {
  try {
    const res = await axios.post(`${apiURL}/api/product/delete-product`, { pId }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const productByCategory = async (catId) => {
  try {
    const res = await axios.post(`${apiURL}/api/product/product-by-category`, { catId }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

export const productByPrice = async (price) => {
  try {
    const res = await axios.post(`${apiURL}/api/product/product-by-price`, { price }, Headers());
    return res.data;
  } catch (error) {
    console.log(error);
    return error.response?.data;
  }
};

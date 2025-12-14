import axios from "axios";

const apiURL = process.env.REACT_APP_API_URL;

// Check if JWT exists
export const isAuthenticate = () => {
  if (typeof window === "undefined") return false;

  const jwt = localStorage.getItem("jwt");
  if (!jwt) return false;

  try {
    const parsed = JSON.parse(jwt);
    return parsed;
  } catch (err) {
    return false;
  }
};

// Check if logged-in user is admin
export const isAdmin = () => {
  const auth = isAuthenticate();
  if (auth && auth.user && auth.user.role === 1) {
    return true;
  }
  return false;
};

// API: login
export const loginReq = async (data) => {
  try {
    const res = await axios.post(`${apiURL}/api/signin`, data);
    return res.data;
  } catch (err) {
    console.log(err);
  }
};

// API: signup
export const signupReq = async (data) => {
  try {
    const res = await axios.post(`${apiURL}/api/signup`, data);
    return res.data;
  } catch (err) {
    console.log(err);
  }
};

import api from "./Api";

export const registerUser = (userData) => {
  return api.post("/User/register", userData);
};

export const loginUser = (loginData) => {
  return api.post("/User/login", loginData);
};
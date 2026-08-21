import api from "./Api";

export const checkout = (checkoutData) => {
  return api.post("/Orders/checkout", checkoutData);
};

export const getOrderHistory = (userId) => {
  return api.get(`/Orders/user/${userId}`);
};

export const getOrderById = (orderId) => {
  return api.get(`/Orders/${orderId}`);
};

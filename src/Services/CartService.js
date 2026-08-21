import api from "./Api";

export const getCart = (userId) => {
  return api.get(`/Cart/${userId}`);
};

export const addToCart = (cartData) => {
  return api.post("/Cart/add", cartData);
};

export const updateCartItem = (cartItemId, quantity) => {
  return api.put(`/Cart/update/${cartItemId}`, null, {
    params: {
      quantity,
    },
  });
};

export const removeCartItem = (cartItemId) => {
  return api.delete(`/Cart/remove/${cartItemId}`);
};

export const clearCart = (userId) => {
  return api.delete(`/Cart/clear/${userId}`);
};

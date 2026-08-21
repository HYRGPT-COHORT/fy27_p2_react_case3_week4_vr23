import api from "./Api";

export const getProducts = (searchTerm = "") => {
  const trimmedSearchTerm = searchTerm.trim();

  if (!trimmedSearchTerm) {
    return api.get("/Products");
  }

  return api.get("/Products", {
    params: {
      searchTerm: trimmedSearchTerm,
    },
  });
};

export const getProductById = (productId) => {
  return api.get(`/Products/${productId}`);
};

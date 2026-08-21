import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../Services/ProductService";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const fetchProducts = async (searchTerm = "") => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await getProducts(searchTerm);
      setProducts(response.data);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Unable to load products. Please try again.";

      setErrorMessage(message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

const handleSearchChange = (event) => {
  const value = event.target.value;

  setSearchInput(value);

  if (value === "") {
    handleClearSearch();
  }
};


  const handleSearchSubmit = (event) => {
    event.preventDefault();
    fetchProducts(searchInput);
  };

  const handleViewDetails = (productId) => {
    navigate(`/products/${productId}`);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    fetchProducts();
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h1 className="mb-1">Products</h1>
          <p className="text-muted mb-0">
            Browse products and find what you need.
          </p>
        </div>

        <form className="d-flex" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            className="form-control me-2"
            placeholder="Search products"
            value={searchInput}
            onChange={handleSearchChange}
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>
      </div>

      {searchInput && (
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm mb-3"
          onClick={handleClearSearch}
        >
          Clear Search
        </button>
      )}

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {errorMessage && !loading && (
        <div className="alert alert-danger" role="alert">
          {errorMessage}
        </div>
      )}

      {!loading && !errorMessage && products.length === 0 && (
        <div className="alert alert-info" role="alert">
          No products found.
        </div>
      )}

      {!loading && !errorMessage && products.length > 0 && (
        <div className="row g-4">
          {products.map((product) => (
            <div className="col-sm-6 col-lg-4 col-xl-3" key={product.productID}>
              <div className="card h-100 shadow-sm">
                {product.productUrl && (
                  <img
                    src={product.productUrl}
                    className="card-img-top"
                    alt={product.productName}
                    style={{ height: "200px", objectFit: "cover" }}
                  />
                )}

                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{product.productName}</h5>

                  <p className="card-text text-muted mb-2">
                    {product.categoryName}
                  </p>

                  <p className="card-text flex-grow-1">
                    {product.description}
                  </p>

                  <h6 className="text-primary mb-3">
                    ₹{Number(product.price).toFixed(2)}
                  </h6>

                  <button
                    type="button"
                    className="btn btn-outline-primary w-100"
                    onClick={() => handleViewDetails(product.productID)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductsPage;

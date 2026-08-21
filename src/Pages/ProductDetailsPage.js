import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { addToCart } from "../Services/CartService";
import { getProductById } from "../Services/ProductService";

function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { userID, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await getProductById(productId);
        setProduct(response.data);
      } catch (error) {
        const errorText =
          error.response?.data?.message ||
          "Unable to load product details.";

        setErrorMessage(errorText);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const handleQuantityChange = (event) => {
    const selectedQuantity = Number(event.target.value);

    if (
      selectedQuantity >= 1 &&
      selectedQuantity <= product.availableQuantity
    ) {
      setQuantity(selectedQuantity);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: {
            pathname: `/products/${productId}`,
          },
        },
      });
      return;
    }

    try {
      setMessage("");
      setErrorMessage("");

      await addToCart({
        userID,
        productID: Number(productId),
        quantity,
      });

      setMessage("Product added to cart successfully.");
    } catch (error) {
      const errorText =
        error.response?.data?.message ||
        "Unable to add the product to your cart.";

      setErrorMessage(errorText);
    }
  };

  if (loading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (errorMessage && !product) {
    return (
      <div className="container py-4">
        <div className="alert alert-danger" role="alert">
          {errorMessage}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <button
        type="button"
        className="btn btn-outline-secondary mb-4"
        onClick={() => navigate("/products")}
      >
        Back to Products
      </button>

      <div className="row g-4">
        <div className="col-md-5 text-center">
          {product.productUrl ? (
            <img
              src={product.productUrl}
              className="img-fluid rounded"
              alt={product.productName}
            />
          ) : (
            <div className="border rounded p-5 text-muted">
              No product image available
            </div>
          )}
        </div>

        <div className="col-md-7">
          <h1>{product.productName}</h1>

          <p className="text-muted mb-2">
            Category: {product.categoryName}
          </p>

          <h3 className="text-primary mb-3">
            ₹{Number(product.price).toFixed(2)}
          </h3>

          <p>{product.description}</p>

          <p>
            <strong>Available quantity:</strong>{" "}
            {product.availableQuantity}
          </p>

          {message && (
            <div className="alert alert-success" role="alert">
              {message}
            </div>
          )}

          {errorMessage && (
            <div className="alert alert-danger" role="alert">
              {errorMessage}
            </div>
          )}

          {product.availableQuantity > 0 ? (
            <div className="row align-items-end g-3">
              <div className="col-sm-4">
                <label htmlFor="quantity" className="form-label">
                  Quantity
                </label>

                <input
                  id="quantity"
                  type="number"
                  className="form-control"
                  min="1"
                  max={product.availableQuantity}
                  value={quantity}
                  onChange={handleQuantityChange}
                />
              </div>

              <div className="col-sm-8">
                <button
                  type="button"
                  className="btn btn-primary w-100"
                  onClick={handleAddToCart}
                >
                  {isAuthenticated
                    ? "Add to Cart"
                    : "Login to Add to Cart"}
                </button>
              </div>
            </div>
          ) : (
            <div className="alert alert-warning" role="alert">
              This product is currently out of stock.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsPage;

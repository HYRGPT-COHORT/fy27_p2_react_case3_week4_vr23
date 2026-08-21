import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import {
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../Services/CartService";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value || 0);

const getErrorMessage = (error, fallbackMessage) => {
  const responseData = error.response?.data;

  if (typeof responseData === "string") {
    return responseData;
  }

  return (
    responseData?.detail ||
    responseData?.message ||
    responseData?.title ||
    fallbackMessage
  );
};

function CartPage() {
  const { userID, isAuthenticated } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    totalPrice: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingItemID, setUpdatingItemID] = useState(null);
  const [clearing, setClearing] = useState(false);

  const loadCart = useCallback(async () => {
    if (userID === undefined || userID === null) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await getCart(userID);
      setCart(response.data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load your cart."));
    } finally {
      setLoading(false);
    }
  }, [userID]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleQuantityChange = async (cartItemID, quantity) => {
    if (quantity < 1) {
      return;
    }

    setUpdatingItemID(cartItemID);
    setError("");

    try {
      await updateCartItem(cartItemID, quantity);
      await loadCart();
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, "Unable to update the cart item.")
      );
    } finally {
      setUpdatingItemID(null);
    }
  };

  const handleRemove = async (cartItemID) => {
    setUpdatingItemID(cartItemID);
    setError("");

    try {
      await removeCartItem(cartItemID);
      await loadCart();
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, "Unable to remove the cart item.")
      );
    } finally {
      setUpdatingItemID(null);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    setError("");

    try {
      await clearCart(userID);
      await loadCart();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to clear the cart."));
    } finally {
      setClearing(false);
    }
  };

  if (!isAuthenticated || userID === undefined || userID === null) {
    return (
      <div className="container py-5 text-center">
        <h2>Please log in to view your cart.</h2>
        <Link to="/login" className="btn btn-primary mt-3">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Cart</h1>
        <Link to="/products" className="btn btn-outline-primary">
          Continue Shopping
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Loading cart...</p>
        </div>
      ) : cart.items.length === 0 ? (
        <div className="alert alert-info text-center">
          Your cart is empty.
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            {cart.items.map((item) => (
              <div className="card mb-3" key={item.cartItemID}>
                <div className="row g-0 align-items-center">
                  <div className="col-md-3 text-center p-3">
                    {item.productUrl && (
                      <img
                        src={item.productUrl}
                        alt={item.productName}
                        className="img-fluid rounded"
                        onError={(event) => {
                          event.currentTarget.classList.add("d-none");
                        }}
                      />
                    )}
                  </div>

                  <div className="col-md-9">
                    <div className="card-body">
                      <h5 className="card-title">{item.productName}</h5>
                      <p className="mb-1">
                        Price: ₹{formatCurrency(item.price)}
                      </p>
                      <p className="fw-bold">
                        Item Total: ₹{formatCurrency(item.itemTotal)}
                      </p>

                      <div className="d-flex align-items-center gap-2">
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() =>
                            handleQuantityChange(
                              item.cartItemID,
                              item.quantity - 1
                            )
                          }
                          disabled={
                            updatingItemID === item.cartItemID ||
                            item.quantity <= 1
                          }
                        >
                          −
                        </button>

                        <span className="fw-bold">{item.quantity}</span>

                        <button
                          className="btn btn-outline-secondary btn-sm"
                          onClick={() =>
                            handleQuantityChange(
                              item.cartItemID,
                              item.quantity + 1
                            )
                          }
                          disabled={updatingItemID === item.cartItemID}
                        >
                          +
                        </button>

                        <button
                          className="btn btn-outline-danger btn-sm ms-2"
                          onClick={() => handleRemove(item.cartItemID)}
                          disabled={updatingItemID === item.cartItemID}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title">Cart Summary</h4>
                <hr />

                <p className="d-flex justify-content-between">
                  <span>Total Items</span>
                  <strong>{cart.totalItems}</strong>
                </p>

                <p className="d-flex justify-content-between fs-5">
                  <span>Total Price</span>
                  <strong>₹{formatCurrency(cart.totalPrice)}</strong>
                </p>

                <Link to="/checkout" className="btn btn-primary w-100 mb-2">
                  Proceed to Checkout
                </Link>

                <button
                  className="btn btn-outline-danger w-100"
                  onClick={handleClear}
                  disabled={clearing}
                >
                  {clearing ? "Clearing..." : "Clear Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;

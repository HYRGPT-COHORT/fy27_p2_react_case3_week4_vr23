import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { getOrderHistory } from "../Services/OrderService";

const getErrorMessage = (error) => {
  const responseData = error.response?.data;

  if (typeof responseData === "string") {
    return responseData;
  }

  return (
    responseData?.detail ||
    responseData?.message ||
    responseData?.title ||
    "Unable to load order history."
  );
};

const formatDate = (date) => {
  if (!date) {
    return "Date unavailable";
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function OrdersPage() {
  const { userID, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      if (userID === undefined || userID === null) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await getOrderHistory(userID);
        setOrders(response.data);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [userID]);

  if (!isAuthenticated || userID === undefined || userID === null) {
    return (
      <div className="container py-5 text-center">
        <h2>Please log in to view your orders.</h2>
        <Link to="/login" className="btn btn-primary mt-3">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Orders</h1>
        <Link to="/products" className="btn btn-outline-primary">
          Continue Shopping
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="alert alert-info text-center">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="row g-4">
          {orders.map((order) => (
            <div className="col-md-6 col-lg-4" key={order.orderID}>
              <div className="card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">
                    Order ID #T{order.orderID}
                  </h5>

                  <p className="card-text mb-1">
                    <strong>Order Date:</strong>{" "}
                    {formatDate(order.orderDate)}
                  </p>

                  <Link
                    to={`/orders/${order.orderID}`}
                    className="btn btn-primary mt-auto"
                  >
                    View Order Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersPage;

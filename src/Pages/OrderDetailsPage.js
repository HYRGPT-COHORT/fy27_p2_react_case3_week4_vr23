import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { getOrderById } from "../Services/OrderService";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value || 0);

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

const getErrorMessage = (error) => {
  const responseData = error.response?.data;

  if (typeof responseData === "string") {
    return responseData;
  }

  return (
    responseData?.detail ||
    responseData?.message ||
    responseData?.title ||
    "Unable to load order details."
  );
};

function OrderDetailsPage() {
  const { orderId } = useParams();
  const { userID, isAuthenticated } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrderDetails = async () => {
      if (
        !isAuthenticated ||
        userID === undefined ||
        userID === null ||
        !orderId
      ) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await getOrderById(orderId);
        const orderData = response.data;

        if (
          orderData.userID !== undefined &&
          Number(orderData.userID) !== Number(userID)
        ) {
          setError("You are not authorized to view this order.");
          return;
        }

        setOrder(orderData);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadOrderDetails();
  }, [orderId, userID, isAuthenticated]);

  if (!isAuthenticated || userID === undefined || userID === null) {
    return (
      <div className="container py-5 text-center">
        <h2>Please log in to view order details.</h2>
        <Link to="/login" className="btn btn-primary mt-3">
          Go to Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2">Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link to="/orders" className="btn btn-outline-primary">
          Back to Orders
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <h2>Order not found.</h2>
        <Link to="/orders" className="btn btn-primary mt-3">
          Back to Orders
        </Link>
      </div>
    );
  }

  const orderItems = order.orderDetails || order.details || [];

  const calculatedTotal = orderItems.reduce(
    (total, item) =>
      total + (item.itemTotal ?? item.quantity * item.price),
    0
  );

  const orderTotal = order.totalPrice ?? calculatedTotal;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Order Details</h1>
        <Link to="/orders" className="btn btn-outline-primary">
          Back to Orders
        </Link>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h4 className="card-title">Order ID #T{order.orderID}</h4>
          <p className="mb-0">
            <strong>Order Date:</strong> {formatDate(order.orderDate)}
          </p>
        </div>
      </div>

      {orderItems.length === 0 ? (
        <div className="alert alert-info">
          No items were found for this order.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-body">
            <h4 className="card-title mb-3">Items in This Order</h4>

            <div className="table-responsive">
              <table className="table table-bordered align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Item Total</th>
                  </tr>
                </thead>

                <tbody>
                  {orderItems.map((item, index) => {
                    const itemTotal =
                      item.itemTotal ?? item.quantity * item.price;

                    return (
                      <tr
                        key={
                          item.orderDetailID ||
                          `${item.productID}-${index}`
                        }
                      >
                        <td>
                          {item.productName || `Product #${item.productID}`}
                        </td>
                        <td>{item.quantity}</td>
                        <td>₹{formatCurrency(item.price)}</td>
                        <td>₹{formatCurrency(itemTotal)}</td>
                      </tr>
                    );
                  })}
                </tbody>

                <tfoot>
                  <tr>
                    <th colSpan="3" className="text-end">
                      Total
                    </th>
                    <th>₹{formatCurrency(orderTotal)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderDetailsPage;

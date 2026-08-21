import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { checkout } from "../Services/OrderService";

const initialCardDetails = {
  cardNumber: "",
  cardHolderName: "",
  expiryDate: "",
  cvv: "",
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
    "Unable to place the order."
  );
};

function CheckoutPage() {
  const navigate = useNavigate();
  const { userID, isAuthenticated } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [cardDetails, setCardDetails] = useState(initialCardDetails);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCardChange = (event) => {
    const { name, value } = event.target;

    setCardDetails((previousDetails) => ({
      ...previousDetails,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (userID === undefined || userID === null) {
      setError("Your user ID could not be found. Please log in again.");
      return;
    }

    setIsSubmitting(true);

    const checkoutData = {
      userID: Number(userID),
      paymentMethod,
    };

    if (paymentMethod === "Credit Card") {
      checkoutData.creditCardDetails = cardDetails;
    }

    try {
      await checkout(checkoutData);
      navigate("/orders");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated || userID === undefined || userID === null) {
    return (
      <div className="container py-5 text-center">
        <h2>Please log in to continue checkout.</h2>
        <Link to="/login" className="btn btn-primary mt-3">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="card-title mb-4">Checkout</h1>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit}>
                <fieldset className="mb-4">
                  <legend className="fs-5">Select Payment Method</legend>

                  <div className="form-check mb-2">
                    <input
                      id="cod"
                      name="paymentMethod"
                      type="radio"
                      value="COD"
                      className="form-check-input"
                      checked={paymentMethod === "COD"}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                    />
                    <label htmlFor="cod" className="form-check-label">
                      Cash on Delivery
                    </label>
                  </div>

                  <div className="form-check">
                    <input
                      id="creditCard"
                      name="paymentMethod"
                      type="radio"
                      value="Credit Card"
                      className="form-check-input"
                      checked={paymentMethod === "Credit Card"}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                    />
                    <label htmlFor="creditCard" className="form-check-label">
                      Credit Card
                    </label>
                  </div>
                </fieldset>

                {paymentMethod === "Credit Card" && (
                  <div className="border rounded p-3 mb-4">
                    <h2 className="fs-5 mb-3">Credit Card Details</h2>

                    <div className="mb-3">
                      <label htmlFor="cardNumber" className="form-label">
                        Card Number
                      </label>
                      <input
                        id="cardNumber"
                        name="cardNumber"
                        type="text"
                        className="form-control"
                        value={cardDetails.cardNumber}
                        onChange={handleCardChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="cardHolderName" className="form-label">
                        Cardholder Name
                      </label>
                      <input
                        id="cardHolderName"
                        name="cardHolderName"
                        type="text"
                        className="form-control"
                        value={cardDetails.cardHolderName}
                        onChange={handleCardChange}
                        required
                      />
                    </div>

                    <div className="row">
                      <div className="col-sm-6 mb-3">
                        <label htmlFor="expiryDate" className="form-label">
                          Expiry Date
                        </label>
                        <input
                          id="expiryDate"
                          name="expiryDate"
                          type="text"
                          className="form-control"
                          placeholder="MM/YY"
                          value={cardDetails.expiryDate}
                          onChange={handleCardChange}
                          required
                        />
                      </div>

                      <div className="col-sm-6 mb-3">
                        <label htmlFor="cvv" className="form-label">
                          CVV
                        </label>
                        <input
                          id="cvv"
                          name="cvv"
                          type="password"
                          className="form-control"
                          value={cardDetails.cvv}
                          onChange={handleCardChange}
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="d-flex gap-2">
                  <Link to="/cart" className="btn btn-outline-secondary w-50">
                    Back to Cart
                  </Link>

                  <button
                    type="submit"
                    className="btn btn-primary w-50"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Placing Order..." : "Place Order"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";

const Buy = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState({});
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");
  const [cardError, setCardError] = useState("");

  const stripe = useStripe();
  const elements = useElements();

  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;
  const loggedInUser = user?.user;

  // Fetch course + create Stripe PaymentIntent
  useEffect(() => {
    const fetchBuyCourseData = async () => {
      if (!token) {
        setError("Please login to buy this course");
        navigate(`/login?redirect=/buy/${courseId}`);
        return;
      }

      try {
        setLoading(true);
        const response = await axios.post(
          `http://localhost:4001/api/v1/course/buy/${courseId}`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        console.log("Buy API Response:", response.data);
        setCourse(response.data.course);
        setClientSecret(response.data.clientSecret);

        toast.success("Payment initialized!");
      } catch (err) {
        console.log("Buy Error:", err);
        if (err?.response?.status === 400) {
          setError("You have already bought this course");
          navigate("/purchases");
        } else {
          toast.error(err?.response?.data?.error || "Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBuyCourseData();
  }, [courseId]);

  // Handle Stripe Payment
  const handlePurchase = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      console.log("Stripe or elements not loaded yet");
      return;
    }

    setLoading(true);
    setCardError("");

    const card = elements.getElement(CardElement);
    if (!card) {
      console.log("CardElement not found");
      setLoading(false);
      return;
    }

    // Step 1: Create Payment Method
    const { error: paymentError, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
    });

    if (paymentError) {
      console.log("Stripe PaymentMethod Error:", paymentError);
      setCardError(paymentError.message);
      setLoading(false);
      return;
    }

    console.log("PaymentMethod Created:", paymentMethod);

    // Step 2: Confirm Payment
    if (!clientSecret) {
      console.log("Client Secret missing");
      setCardError("Payment not initialized correctly");
      setLoading(false);
      return;
    }

    const { paymentIntent, error: confirmError } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card,
        billing_details: {
          name: loggedInUser?.name || "Customer",
          email: loggedInUser?.email,
        },
      },
    });

    if (confirmError) {
      console.log("Stripe Confirm Error:", confirmError);
      setCardError(confirmError.message);
      setLoading(false);
      return;
    }

    // Step 3: Payment Successful
    if (paymentIntent.status === "succeeded") {
      console.log("Payment successful:", paymentIntent);
      toast.success("Payment successful!");
      setCardError(`Your payment ID: ${paymentIntent.id}`);

      const paymentInfo = {
        email: loggedInUser?.email,
        userId: loggedInUser?._id,
        courseId,
        paymentId: paymentIntent.id,
        amount: paymentIntent.amount,
        status: paymentIntent.status,
      };

      console.log("Payment Info:", paymentInfo);
      await axios.post("http://localhost:4001/api/v1/order", paymentInfo, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      })
      .then(response => {
        console.log(response.data);
      }).catch(error =>{
        console.log(error);
        toast.error(error.response.data.error || "Error in making payment");
      })
        navigate("/purchases");
    }

    setLoading(false);
  };

  return (
    <>
      {error ? (
        <div className="flex justify-center items-center h-screen">
          <div className="bg-red-100 text-red-700 px-6 py-4 rounded-lg">
            <p className="text-lg font-semibold">{error}</p>
            <Link
              className="w-full bg-orange-500 text-white py-2 rounded-md hover:bg-orange-600 transition duration-200 mt-3 flex items-center justify-center"
              to="/purchases"
            >
              Go to Purchases
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row my-20 container mx-auto gap-8">
          {/* Order Details */}
          <div className="w-full md:w-1/2 px-6">
            <h1 className="text-2xl font-semibold underline mb-4">Order Details</h1>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <h2 className="text-gray-600 text-sm">Total Price:</h2>
                <p className="text-red-500 font-bold">${course.price}</p>
              </div>
              <div className="flex items-center space-x-2">
                <h2 className="text-gray-600 text-sm">Course Name:</h2>
                <p className="text-red-500 font-bold">{course.title}</p>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="w-full md:w-1/2 flex justify-center items-center">
            <div className="bg-white shadow-lg rounded-lg p-6 w-full max-w-sm">
              <h2 className="text-lg font-semibold mb-4 text-center">
                Process Your Payment
              </h2>

              <form onSubmit={handlePurchase}>
                <label className="block text-gray-700 text-sm mb-2">
                  Credit/Debit Card
                </label>

                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#424770",
                        "::placeholder": { color: "#aab7c4" },
                      },
                      invalid: { color: "#9e2146" },
                    },
                  }}
                />

                <button
                  type="submit"
                  disabled={!stripe || loading}
                  className="mt-8 w-full bg-indigo-500 text-white py-2 rounded-md hover:bg-indigo-600 transition duration-200"
                >
                  {loading ? "Processing..." : "Pay Now"}
                </button>
              </form>

              {cardError && (
                <p className="text-red-500 font-semibold text-xs mt-2">
                  {cardError}
                </p>
              )}

              <button className="w-full bg-orange-500 text-white py-2 rounded-md hover:bg-orange-600 transition duration-200 mt-4 flex items-center justify-center">
                <span className="mr-2">🅿️</span> Other Payment Methods
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Buy;

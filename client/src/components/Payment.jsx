
import { useState } from "react";
import { Link } from "react-router-dom";

function Payment() {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (paymentMethod === "card") {
      setMessage(
        "Online card payment is not connected yet. A secure payment provider is required."
      );
    } else {
      setMessage(
        "Cash on Delivery will be available once order creation is connected to the backend."
      );
    }
  };

  return (
    <section className="min-h-screen bg-[#F8F3E9] px-4 py-12 sm:px-6 sm:py-16">

      <div className="mx-auto max-w-3xl">

        {/* Page Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-[#9A896B]">
            Lunéa Skin
          </p>

          <h1 className="font-serif text-3xl text-[#46502F] sm:text-4xl">
            Complete Your Payment
          </h1>

          <p className="mt-3 text-sm text-[#77756D]">
            Choose your preferred payment method.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DDCC] bg-[#FBF7EF] p-5 shadow-sm sm:p-8">

          <h2 className="mb-6 font-serif text-xl text-[#46502F]">
            Payment Method
          </h2>

          {/* Payment Methods */}
          <div className="grid gap-4 sm:grid-cols-2">

            <button
              type="button"
              onClick={() => {
                setPaymentMethod("card");
                setMessage("");
              }}
              aria-pressed={paymentMethod === "card"}
              className={`rounded-xl border p-5 text-left transition ${
                paymentMethod === "card"
                  ? "border-[#68734A] bg-[#F1F0E5]"
                  : "border-[#E8DDCC] hover:border-[#A5A88A]"
              }`}
            >
              <span className="mb-3 block text-2xl">💳</span>

              <span className="block font-medium text-[#46502F]">
                Credit / Debit Card
              </span>

              <span className="mt-1 block text-xs text-[#77756D]">
                Pay securely online
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod("cod");
                setMessage("");
              }}
              aria-pressed={paymentMethod === "cod"}
              className={`rounded-xl border p-5 text-left transition ${
                paymentMethod === "cod"
                  ? "border-[#68734A] bg-[#F1F0E5]"
                  : "border-[#E8DDCC] hover:border-[#A5A88A]"
              }`}
            >
              <span className="mb-3 block text-2xl">📦</span>

              <span className="block font-medium text-[#46502F]">
                Cash on Delivery
              </span>

              <span className="mt-1 block text-xs text-[#77756D]">
                Pay when your order arrives
              </span>
            </button>

          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit}>

            {paymentMethod === "card" ? (

              <div className="mt-8">

                <h3 className="mb-5 font-serif text-lg text-[#46502F]">
                  Card Details
                </h3>

                <div className="space-y-5">

                  <div>
                    <label className="mb-2 block text-sm text-[#46502F]">
                      Cardholder Name
                    </label>

                    <input
                      type="text"
                      placeholder="Name on card"
                      autoComplete="cc-name"
                      required
                      className="w-full rounded-lg border border-[#E8DDCC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#68734A]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-[#46502F]">
                      Card Number
                    </label>

                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="1234 5678 9012 3456"
                      autoComplete="cc-number"
                      required
                      className="w-full rounded-lg border border-[#E8DDCC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#68734A]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <label className="mb-2 block text-sm text-[#46502F]">
                        Expiry Date
                      </label>

                      <input
                        type="text"
                        placeholder="MM / YY"
                        autoComplete="cc-exp"
                        required
                        className="w-full rounded-lg border border-[#E8DDCC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#68734A]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm text-[#46502F]">
                        CVV
                      </label>

                      <input
                        type="password"
                        inputMode="numeric"
                        placeholder="123"
                        autoComplete="cc-csc"
                        required
                        className="w-full rounded-lg border border-[#E8DDCC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#68734A]"
                      />
                    </div>

                  </div>

                </div>

                <p className="mt-5 text-xs leading-5 text-[#8A8579]">
                  Secure online payments will be enabled after connecting
                  a payment provider. Do not enter real card details yet.
                </p>

              </div>

            ) : (

              <div className="mt-8 rounded-xl border border-[#E8DDCC] bg-[#F5F0E6] p-5">

                <h3 className="font-serif text-lg text-[#46502F]">
                  Cash on Delivery
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#77756D]">
                  You can pay in cash when your order is delivered
                  to your address.
                </p>

                <p className="mt-3 text-xs text-[#9A896B]">
                  Your order will be confirmed after we connect
                  this option to the backend.
                </p>

              </div>

            )}

            {message && (
              <p
                role="alert"
                className="mt-5 rounded-lg bg-[#F1EAE0] p-4 text-sm leading-6 text-[#46502F]"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="mt-8 w-full rounded-full bg-[#46502F] py-3.5 text-sm font-medium text-white transition hover:bg-[#68734A]"
            >
              {paymentMethod === "card"
                ? "Continue to Secure Payment"
                : "Place Order"}
            </button>

          </form>

          <Link
            to="/cart"
            className="mt-5 block text-center text-sm text-[#77756D] underline underline-offset-4 transition hover:text-[#46502F]"
          >
            Back to Cart
          </Link>

        </div>

        <p className="mt-8 text-center font-serif text-sm italic text-[#9A896B]">
          Thank you for choosing Lunéa Skin.
        </p>

      </div>

    </section>
  );
}

export default Payment;

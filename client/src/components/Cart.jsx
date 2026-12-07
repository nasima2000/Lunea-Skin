
import { Link } from "react-router-dom";
import { useCart } from "../context/cartContext";

const Cart = () => {
  const { items, isLoading, error, setItemQuantity, removeItem } = useCart();
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  return (
    <section className="min-h-screen bg-[#F8F3E9] px-4 py-12 sm:px-6 sm:py-16">

      <div className="mx-auto max-w-6xl">

        <h1 className="mb-10 text-center font-serif text-3xl text-[#46502F] sm:text-4xl">
          Your Shopping Cart
        </h1>

        {error && (
          <p className="mb-6 text-center text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        {isLoading ? (
          <p className="py-16 text-center text-[#77756D]" role="status">
            Loading your cart...
          </p>
        ) : items.length === 0 ? (

          <div className="py-16 text-center">

            <p className="mb-6 text-[#77756D]">
              Your cart is currently empty.
            </p>

            <Link
              to="/shop"
              className="inline-block rounded-full bg-[#46502F] px-8 py-3 text-sm text-white transition hover:bg-[#68734A]"
            >
              Continue Shopping
            </Link>

          </div>

        ) : (

          <div className="grid gap-10 lg:grid-cols-3">

            {/* Cart Products */}
            <div className="space-y-5 lg:col-span-2">

              {items.map(({ productId, product, quantity }) => (

                <div
                  key={productId}
                  className="flex flex-col gap-5 rounded-2xl border border-[#E8DDCC] bg-[#FBF7EF] p-4 sm:flex-row sm:items-center"
                >

                  {/* Product Image */}
                  <div className="h-28 w-full rounded-xl bg-[#F1EAE0] p-3 sm:w-28">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* Product Information */}
                  <div className="flex-1">

                    <h2 className="font-serif text-lg text-[#46502F]">
                      {product.name}
                    </h2>

                    <p className="mt-2 text-sm text-[#77756D]">
                      ${Number(product.price).toFixed(2)}
                    </p>

                    {Math.floor(Number(product.stock)) < 1 && (
                      <p className="mt-1 text-sm text-red-700">
                        Currently unavailable
                      </p>
                    )}
                    {Math.floor(Number(product.stock)) >= 1 &&
                      quantity > Math.floor(Number(product.stock)) && (
                      <p className="mt-1 text-sm text-red-700">
                        Only {Math.floor(Number(product.stock))} currently available
                      </p>
                    )}

                  </div>

                  {/* Quantity */}
                  <div className="flex items-center gap-3">

                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.name}`}
                      disabled={quantity <= 1}
                      onClick={() => setItemQuantity(productId, quantity - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CEBD] text-[#46502F]"
                    >
                      -
                    </button>

                    <span className="text-sm text-[#46502F]">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.name}`}
                      disabled={quantity >= Math.floor(Number(product.stock))}
                      onClick={() => setItemQuantity(productId, quantity + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CEBD] text-[#46502F] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      +
                    </button>

                  </div>

                  {/* Remove */}
                  <button
                    type="button"
                    onClick={() => removeItem(productId)}
                    className="text-sm text-red-700 transition hover:text-red-900"
                  >
                    Remove
                  </button>

                </div>

              ))}

            </div>

            {/* Order Summary */}
            <div className="h-fit rounded-2xl border border-[#E8DDCC] bg-[#FBF7EF] p-6">

              <h2 className="font-serif text-xl text-[#46502F]">
                Order Summary
              </h2>

              <div className="mt-6 flex justify-between text-sm text-[#77756D]">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div className="mt-4 flex justify-between border-t border-[#E8DDCC] pt-4 text-sm text-[#46502F]">
                <span>Total</span>
                <span className="font-semibold">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

           {/* link to payment*/}
       <Link
       to="/payment"
        className="mt-8 block w-full rounded-full bg-[#46502F] py-3 text-center text-sm text-white transition hover:bg-[#68734A]"
       >
         Checkout
         </Link>
              <Link
                to="/shop"
                className="mt-4 block text-center text-sm text-[#77756D] underline underline-offset-4"
              >
                Continue Shopping
              </Link>

            </div>

          </div>

        )}

      </div>

    </section>
  );
};

export default Cart;

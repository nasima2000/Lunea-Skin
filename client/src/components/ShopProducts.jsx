
import { useEffect, useState } from "react";
import { getProducts } from "../services/api";
import { useCart } from "../context/cartContext";

function ShopProducts() {
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getProducts({ signal: controller.signal })
      .then((data) => {
        setProducts(data);
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }

        console.error("Error fetching products:", error);
        setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="bg-[#F8F3E9] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-7xl">

        {/* Products Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">

          {isLoading ? (
            <p className="col-span-full text-center text-sm text-[#77756D]" role="status">
              Loading products...
            </p>
          ) : error ? (
            <p className="col-span-full text-center text-sm text-[#77756D]" role="alert">
              {error}
            </p>
          ) : products.length === 0 ? (
            <p className="col-span-full text-center text-sm text-[#77756D]" role="status">
              No products are available right now.
            </p>
          ) : products.map((product) => (
            <div
              key={product._id}
              className="overflow-hidden rounded-2xl border border-[#E8DDCC] bg-[#FBF7EF] p-3 transition-shadow duration-300 hover:shadow-md sm:p-4"
            >

              {/* Product Image */}
              <div className="aspect-square overflow-hidden rounded-xl bg-[#F1EAE0] p-4 sm:p-5">

                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-contain transition-transform duration-500 hover:scale-105"
                />

              </div>

              {/* Product Information */}
              <div className="mt-4 text-center">

                <h3 className="font-serif text-sm text-[#46502F] sm:text-base">
                  {product.name}
                </h3>

                <p className="mt-2 text-sm text-[#77756D]">
                  ${product.price}.00
                </p>

                {/* Add to Cart Button */}
                <button
                  type="button"
                  disabled={Math.floor(Number(product.stock)) < 1}
                  onClick={() => addItem(product)}
                  className="mt-3 rounded-full bg-[#46502F] px-6 py-2.5 text-xs text-white transition-all duration-300 hover:bg-[#68734A] hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add to Cart
                </button>

              </div>

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}

export default ShopProducts;

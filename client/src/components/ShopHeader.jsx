

function ShopHeader() {
  const categories = [
    "All Products",
    "Cleansers",
    "Serums",
    "Moisturizers",
    "Sun Care",
  ];

  return (
    <section className="bg-[#F8F3E9] px-6 py-10 text-center ">

      <p className="mb-3 text-xs tracking-[0.3em] text-[#85866A]">
        DISCOVER OUR COLLECTION
      </p>

      <h1 className="mb-3 font-serif text-4xl text-[#46502F] md:text-5xl">
        Our Shop
      </h1>

      <p className="mb-8 text-sm text-[#77756D]">
        Explore our skincare essentials, made for your daily ritual
      </p>


   

    </section>
  );
}

export default ShopHeader;

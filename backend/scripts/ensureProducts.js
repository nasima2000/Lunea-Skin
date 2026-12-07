require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const Product = require("../models/Product");

const originalProducts = [
  {
    name: "Hydrating Face Toner",
    price: 24,
    category: "Toners",
    image: "/Images/product-1.png",
  },
  {
    name: "Vitamin C Serum",
    price: 32,
    category: "Serums",
    image: "/Images/product-2.png",
  },
  {
    name: "SPF 50 Sunscreen",
    price: 28,
    category: "Sun Care",
    image: "/Images/product-5.png",
  },
  {
    name: "Night Repair Cream",
    price: 36,
    category: "Moisturizers",
    image: "/Images/product-4.png",
  },
  {
    name: "Hyaluronic Acid Serum",
    price: 30,
    category: "Serums",
    image: "/Images/product-3.png",
  },
  {
    name: "Eye Cream",
    price: 26,
    category: "Eye Care",
    image: "/Images/product-6.png",
  },
];

const normalizeName = (name) => name.trim().toLocaleLowerCase("en");

async function ensureProducts() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 12000,
  });

  const existingProducts = await Product.find({}, "name").lean();
  const existingNames = new Set(existingProducts.map(({ name }) => normalizeName(name)));
  const missingProducts = originalProducts.filter(
    ({ name }) => !existingNames.has(normalizeName(name))
  );

  if (missingProducts.length > 0) {
    await Product.insertMany(missingProducts);
  }

  console.log(
    `Product check complete: ${missingProducts.length} inserted, ${originalProducts.length - missingProducts.length} already present`
  );
}

ensureProducts()
  .catch((error) => {
    const causeCode = error.cause?.code || error.reason?.servers?.values?.().next?.().value?.error?.cause?.code;
    console.error(
      `Product check failed (${error.name || "Error"}${causeCode ? `, ${causeCode}` : ""})`
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

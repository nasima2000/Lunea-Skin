const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const productFields = "name price image stock";

function formatCartItems(items) {
  return items.flatMap((item) => {
    const product = item.product;
    if (!product || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
      return [];
    }

    return [{
      productId: product._id.toString(),
      quantity: item.quantity,
      product: {
        _id: product._id.toString(),
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
      },
    }];
  });
}

router.get("/", authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.product",
      productFields
    );

    if (!cart) {
      return res.json({ items: [], removedProductCount: 0 });
    }

    const items = formatCartItems(cart.items);
    const removedProductCount = cart.items.length - items.length;

    if (removedProductCount > 0) {
      cart.items = items.map(({ productId, quantity }) => ({
        product: productId,
        quantity,
      }));
      await cart.save();
    }

    return res.json({ items, removedProductCount });
  } catch (error) {
    console.error("GET cart error:", error);
    return res.status(500).json({ message: error.message });
  }
});

router.put("/", authMiddleware, async (req, res) => {
  try {
    if (!Array.isArray(req.body?.items)) {
      return res.status(400).json({ message: "Cart items must be an array" });
    }

    const quantitiesByProduct = new Map();
    for (const item of req.body.items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({ message: "Invalid cart item" });
      }

      const productId = new mongoose.Types.ObjectId(item.productId).toString();
      const quantity =
        (quantitiesByProduct.get(productId) || 0) + item.quantity;
      if (!Number.isSafeInteger(quantity)) {
        return res.status(400).json({ message: "Invalid cart quantity" });
      }
      quantitiesByProduct.set(productId, quantity);
    }

    const productIds = [...quantitiesByProduct.keys()];
    const products = productIds.length
      ? await Product.find({ _id: { $in: productIds } }).select(productFields)
      : [];
    const availableProductIds = new Set(
      products.map((product) => product._id.toString())
    );
    const validItems = productIds
      .filter((productId) => availableProductIds.has(productId))
      .map((productId) => ({
        product: productId,
        quantity: quantitiesByProduct.get(productId),
      }));

    const cart = await Cart.findOneAndUpdate(
      { user: req.user.id },
      { $set: { items: validItems } },
      { new: true, upsert: true, runValidators: true }
    ).populate("items.product", productFields);
    const items = formatCartItems(cart.items);
    const removedProductCount =
      productIds.length - validItems.length + cart.items.length - items.length;

    if (cart.items.length !== items.length) {
      cart.items = items.map(({ productId, quantity }) => ({
        product: productId,
        quantity,
      }));
      await cart.save();
    }

    return res.json({
      items,
      removedProductCount,
    });
  } catch (error) {
    console.error("PUT cart error:", error);
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;

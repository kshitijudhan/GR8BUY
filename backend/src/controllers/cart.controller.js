import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { findProductByPublicId, isValidProductId } from "../utils/productId.js";

export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );

    const items = (cart?.items ?? [])
      .filter((item) => item.product)
      .map(({ product, quantity }) => {
        const { sourceId, ...productData } = product.toObject();

        return {
          ...productData,
          id: sourceId ?? productData._id.toString(),
          quantity,
        };
      });

    return res.status(200).json({ items });
  } catch (error) {
    console.error("Could not fetch cart:", error);
    return res.status(500).json({ message: "Could not fetch cart" });
  }
};

export const saveCart = async (req, res) => {
  const items = req.body?.items;

  if (
    !Array.isArray(items) ||
    items.some(
      (item) =>
        !isValidProductId(item?.id) ||
        !Number.isInteger(item?.quantity) ||
        item.quantity < 1,
    )
  ) {
    return res.status(400).json({ message: "Cart items are invalid" });
  }

  const ids = items.map((item) => String(item.id));

  if (new Set(ids).size !== ids.length) {
    return res
      .status(400)
      .json({ message: "Cart contains duplicate products" });
  }

  try {
    const products = await Promise.all(
      items.map((item) => findProductByPublicId(item.id)),
    );

    if (products.some((product) => !product)) {
      return res.status(404).json({ message: "A cart product was not found" });
    }

    const productsById = new Map(
      items.map((item, index) => [String(item.id), products[index]]),
    );

    for (const item of items) {
      const product = productsById.get(String(item.id));

      if (item.quantity > product.stock) {
        return res.status(409).json({
          message: `${product.title} has only ${product.stock} available`,
        });
      }
    }

    const savedItems = items.map((item) => ({
      product: productsById.get(String(item.id))._id,
      quantity: item.quantity,
    }));

    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: savedItems } },
      { upsert: true, new: true, runValidators: true },
    );

    return res.status(200).json({ message: "Cart saved" });
  } catch (error) {
    console.error("Could not save cart:", error);
    return res.status(500).json({ message: "Could not save cart" });
  }
};

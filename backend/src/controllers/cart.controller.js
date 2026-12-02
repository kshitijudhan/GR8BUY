import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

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

  if (!Array.isArray(items)) {
    return res.status(400).json({ message: "Cart items must be an array" });
  }

  const hasInvalidItem = items.some(
    (item) =>
      !Number.isInteger(item?.id) ||
      item.id < 1 ||
      !Number.isInteger(item?.quantity) ||
      item.quantity < 1,
  );

  if (hasInvalidItem) {
    return res.status(400).json({ message: "Cart contains invalid items" });
  }

  const ids = items.map((item) => item.id);

  if (new Set(ids).size !== ids.length) {
    return res
      .status(400)
      .json({ message: "Cart contains duplicate products" });
  }

  try {
    const products = await Product.find({ sourceId: { $in: ids } });
    const productsBySourceId = new Map(
      products.map((product) => [product.sourceId, product]),
    );

    if (products.length !== ids.length) {
      return res.status(404).json({ message: "A cart product was not found" });
    }

    for (const item of items) {
      const product = productsBySourceId.get(item.id);

      if (item.quantity > product.stock) {
        return res.status(409).json({
          message: `${product.title} has only ${product.stock} available`,
        });
      }
    }

    const savedItems = items.map((item) => ({
      product: productsBySourceId.get(item.id)._id,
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

import { Product } from "../models/product.model.js";
import { Wishlist } from "../models/wishlist.model.js";

export const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
      "products",
    );

    const products = (wishlist?.products ?? []).map((product) => {
      const { sourceId, ...productData } = product.toObject();

      return {
        ...productData,
        id: sourceId ?? productData._id.toString(),
      };
    });

    return res.status(200).json({ products });
  } catch (error) {
    console.error("Could not fetch wishlist:", error);
    return res.status(500).json({ message: "Could not fetch wishlist" });
  }
};

export const saveWishlist = async (req, res) => {
  const ids = req.body?.ids;

  if (
    !Array.isArray(ids) ||
    ids.some((id) => !Number.isInteger(id) || id < 1)
  ) {
    return res.status(400).json({ message: "Wishlist IDs are invalid" });
  }

  const uniqueIds = [...new Set(ids)];

  try {
    const products = await Product.find({
      sourceId: { $in: uniqueIds },
    });

    if (products.length !== uniqueIds.length) {
      return res
        .status(404)
        .json({ message: "A wishlist product was not found" });
    }

    await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $set: { products: products.map((product) => product._id) } },
      { upsert: true, new: true, runValidators: true },
    );

    return res.status(200).json({ message: "Wishlist saved" });
  } catch (error) {
    console.error("Could not save wishlist:", error);
    return res.status(500).json({ message: "Could not save wishlist" });
  }
};

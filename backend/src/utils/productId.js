import { Product } from "../models/product.model.js";

export const isValidProductId = (id) =>
  (typeof id === "number" && Number.isInteger(id) && id > 0) ||
  (typeof id === "string" && (/^\d+$/.test(id) || /^[a-f\d]{24}$/i.test(id)));

// Seeded products use numeric source IDs; admin-created products use MongoDB IDs.
export const findProductByPublicId = (id) => {
  if (typeof id === "number" || /^\d+$/.test(String(id))) {
    return Product.findOne({ sourceId: Number(id) });
  }

  if (typeof id === "string" && /^[a-f\d]{24}$/i.test(id)) {
    return Product.findById(id);
  }

  return null;
};

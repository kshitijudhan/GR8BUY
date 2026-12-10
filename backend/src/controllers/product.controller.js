import { Product } from "../models/product.model.js";

const formatProduct = (product) => {
  // Keep source IDs private while preserving the frontend's public product ID.
  const { sourceId, ...productData } = product.toObject();
  return { ...productData, id: sourceId ?? productData._id.toString() };
};

const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ sourceId: 1 });

    res.status(200).json({
      products: products.map(formatProduct),
      total: products.length,
    });
  } catch (error) {
    console.error("Could not fetch products:", error);
    res.status(500).json({ message: "Could not fetch products" });
  }
};

const getProductById = async (req, res) => {
  const id = req.params.id;
  let product;

  if (/^\d+$/.test(id)) {
    product = await Product.findOne({ sourceId: Number(id) });
  } else if (/^[a-f\d]{24}$/i.test(id)) {
    product = await Product.findById(id);
  } else {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  return res.status(200).json(formatProduct(product));
};

export { getProducts, getProductById };

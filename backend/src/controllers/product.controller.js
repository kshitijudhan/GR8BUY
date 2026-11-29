import { Product } from "../models/product.model.js";

const formatProduct = (product) => {
  const { sourceId, ...productData } = product.toObject();
  return { ...productData, id: sourceId };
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
  const sourceId = Number(req.params.id);

  if (!Number.isInteger(sourceId) || sourceId < 1) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findOne({ sourceId });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(formatProduct(product));
  } catch (error) {
    console.error("Could not fetch product:", error);
    res.status(500).json({ message: "Could not fetch product" });
  }
};

export { getProducts, getProductById };

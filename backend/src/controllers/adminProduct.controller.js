import { Product } from "../models/product.model.js";

export const createProduct = async (req, res) => {
  try {
    const { id, _id, sourceId, createdAt, updatedAt, ...productData } =
      req.body;

    const product = await Product.create(productData);
    const productObject = product.toObject();

    return res.status(201).json({
      product: {
        ...productObject,
        id: productObject._id.toString(),
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Product details are invalid" });
    }

    console.error("Could not create product:", error);
    return res.status(500).json({ message: "Could not create product" });
  }
};

const getProductFilter = (id) => {
  if (/^\d+$/.test(id)) {
    return { sourceId: Number(id) };
  }

  if (/^[a-f\d]{24}$/i.test(id)) {
    return { _id: id };
  }

  return null;
};

const editableFields = [
  "title",
  "description",
  "category",
  "price",
  "discountPercentage",
  "stock",
  "tags",
  "brand",
  "sku",
  "weight",
  "dimensions",
  "warrantyInformation",
  "shippingInformation",
  "availabilityStatus",
  "returnPolicy",
  "minimumOrderQuantity",
  "meta",
  "thumbnail",
  "images",
];

const formatProduct = (product) => {
  const { sourceId, ...productData } = product.toObject();

  return {
    ...productData,
    id: sourceId ?? productData._id.toString(),
  };
};

export const updateProduct = async (req, res) => {
  const filter = getProductFilter(req.params.id);

  if (!filter) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findOne(filter);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    await product.save();

    return res.status(200).json({ product: formatProduct(product) });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Product details are invalid" });
    }

    console.error("Could not update product:", error);
    return res.status(500).json({ message: "Could not update product" });
  }
};

export const deleteProduct = async (req, res) => {
  const filter = getProductFilter(req.params.id);

  if (!filter) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  try {
    const product = await Product.findOneAndDelete(filter);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({ message: "Product deleted" });
  } catch (error) {
    console.error("Could not delete product:", error);
    return res.status(500).json({ message: "Could not delete product" });
  }
};

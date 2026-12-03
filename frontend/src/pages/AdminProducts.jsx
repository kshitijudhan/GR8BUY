import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createProduct } from "@/lib/api";

export default function AdminProducts() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const product = {
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
      price: Number(formData.get("price")),
      discountPercentage: Number(formData.get("discountPercentage") || 0),
      stock: Number(formData.get("stock")),
      brand: formData.get("brand"),
      sku: formData.get("sku"),
      returnPolicy: formData.get("returnPolicy"),
      thumbnail: formData.get("thumbnail"),
      images: [formData.get("thumbnail")],
    };

    try {
      setIsSaving(true);
      await createProduct(product);
      toast.success("Product created");
      form.reset();
    } catch (error) {
      toast.error(error.message || "Could not create product");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin: Add Product</title>
      </Helmet>

      <main className="mx-auto max-w-2xl px-6 py-10">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-bold">Add a product</h1>
            <p className="text-muted-foreground">
              Enter the product details for the GR8BUY catalog.
            </p>
          </CardHeader>

          <CardContent>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" name="title" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" name="description" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountPercentage">Discount (%)</Label>
                <Input
                  id="discountPercentage"
                  name="discountPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  defaultValue="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Brand</Label>
                <Input id="brand" name="brand" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" name="sku" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="returnPolicy">Return policy</Label>
                <Input id="returnPolicy" name="returnPolicy" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="thumbnail">Image URL</Label>
                <Input id="thumbnail" name="thumbnail" type="url" required />
              </div>

              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Create product"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </>
  );
}

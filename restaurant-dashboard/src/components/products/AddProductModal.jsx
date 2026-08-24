import { useState } from "react";
import { Upload } from "lucide-react";
import toast from "react-hot-toast";

function readFoodImage(file, onDone) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    toast.error("Please upload an image file.");
    return;
  }
  if (file.size > 1.5 * 1024 * 1024) {
    toast.error("Image must be under 1.5MB.");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onDone(reader.result);
  reader.onerror = () => toast.error("Could not read the image file.");
  reader.readAsDataURL(file);
}

export default function AddProductModal({
  isOpen,
  onClose,
  onAddProduct,
  categories = [],
}) {
  const categoryOptions =
    categories.length > 0
      ? categories.filter((c) => c.status !== "Inactive").map((c) => c.name)
      : ["Burger", "Pizza", "Drinks", "Fries"];

  const [formData, setFormData] = useState({
    name: "",
    category: categoryOptions[0] || "Burger",
    price: "",
    stock: "",
    status: "Available",
    image: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.price ||
      !formData.stock
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    const newProduct = {
      id: Date.now(),
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      image: formData.image || "",
      status:
        Number(formData.stock) === 0
          ? "Out of Stock"
          : Number(formData.stock) < 10
          ? "Low Stock"
          : "Available",
    };

    onAddProduct(newProduct);

    setFormData({
      name: "",
      category: "Burger",
      price: "",
      stock: "",
      status: "Available",
      image: "",
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b p-6">

          <h2 className="text-2xl font-bold text-gray-800">
            Add Product
          </h2>

          <button
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-gray-800"
          >
            ×
          </button>

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>

          <div className="space-y-5 p-6">

            {/* Product Name */}
            <div>
              <label className="mb-2 block font-medium">
                Product Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter product name"
                className="w-full rounded-lg border p-3 outline-none focus:border-yellow-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block font-medium">
                Category
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-lg border p-3 outline-none focus:border-yellow-500"
              >
                {categoryOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="mb-2 block font-medium">
                Price
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
                className="w-full rounded-lg border p-3 outline-none focus:border-yellow-500"
              />
            </div>

            {/* Stock */}
            <div>
              <label className="mb-2 block font-medium">
                Stock
              </label>

              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="Enter stock quantity"
                className="w-full rounded-lg border p-3 outline-none focus:border-yellow-500"
              />
            </div>

            {/* Food Image */}
            <div>
              <label className="mb-2 block font-medium">
                Food Image
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border bg-gray-100">
                  {formData.image ? (
                    <img
                      src={formData.image}
                      alt="Food preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">No image</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm hover:bg-gray-50">
                    <Upload size={18} />
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        readFoodImage(e.target.files?.[0], (image) =>
                          setFormData((prev) => ({ ...prev, image }))
                        )
                      }
                    />
                  </label>
                  {formData.image ? (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, image: "" }))
                      }
                      className="rounded-lg border px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t p-6">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-5 py-3 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-yellow-500 px-5 py-3 text-white hover:bg-yellow-600"
            >
              Save Product
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}
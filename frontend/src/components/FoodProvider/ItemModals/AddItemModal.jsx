import React, { useState } from "react";

function AddItemModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image_url: "",
    is_available: true,
    ingredients: "",
    dietary_info: "",
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Food name is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";

    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (formData.image_url && !/^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(formData.image_url)) {
      newErrors.image_url = "Enter a valid image URL ending with jpg, jpeg, png, gif, or webp";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      price: Number(formData.price) || 0,
      ingredients: formData.ingredients
        ? formData.ingredients.split(",").map((i) => i.trim()).filter(Boolean)
        : [],
      dietary_info: formData.dietary_info
        ? formData.dietary_info.split(",").map((d) => d.trim()).filter(Boolean)
        : [],
    };

    try {
      const res = await fetch(
        "http://localhost:8085/api/v1/food-provider/menu/create",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        console.error("Server returned non-JSON response:", text);
        return;
      }

      if (res.ok) {
        console.log("Item created:", data);
        onClose();
        window.location.reload();
      } else {
        console.error("Server error:", data);
      }
    } catch (error) {
      console.error("Network or fetch error:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl w-full max-w-lg shadow-lg relative max-h-[90vh] overflow-y-auto">
        {/* header */}
        <div className="p-6 border-b">
          <button
            className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
            onClick={onClose}
          >
            ✕
          </button>
          <h2 className="text-xl font-bold">Add New Food Item</h2>
        </div>

        {/* body */}
        <div className="p-6">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block mb-1 font-medium" htmlFor="name">
                Food Name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                className="w-full border p-2 rounded"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <p className="text-red-600 text-sm">{errors.name}</p>}
            </div>

            <div>
              <label className="block mb-1 font-medium" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                className="w-full border p-2 rounded"
                value={formData.description}
                onChange={handleChange}
              />
              {errors.description && <p className="text-red-600 text-sm">{errors.description}</p>}
            </div>

            <div>
              <label className="block mb-1 font-medium" htmlFor="price">
                Price
              </label>
              <input
                id="price"
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                className="w-full border p-2 rounded"
                value={formData.price}
                onChange={handleChange}
              />
              {errors.price && <p className="text-red-600 text-sm">{errors.price}</p>}
            </div>

            <div>
              <label className="block mb-1 font-medium" htmlFor="category">
                Category (e.g., dessert)
              </label>
              <input
                id="category"
                type="text"
                name="category"
                className="w-full border p-2 rounded"
                value={formData.category}
                onChange={handleChange}
              />
              {errors.category && <p className="text-red-600 text-sm">{errors.category}</p>}
            </div>

            <div>
              <label className="block mb-1 font-medium" htmlFor="image_url">
                Image URL
              </label>
              <input
                id="image_url"
                type="text"
                name="image_url"
                className="w-full border p-2 rounded"
                value={formData.image_url}
                onChange={handleChange}
              />
              {errors.image_url && <p className="text-red-600 text-sm">{errors.image_url}</p>}
            </div>

            <div>
              <label className="block mb-1 font-medium" htmlFor="ingredients">
                Ingredients (comma separated)
              </label>
              <input
                id="ingredients"
                type="text"
                name="ingredients"
                className="w-full border p-2 rounded"
                value={formData.ingredients}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block mb-1 font-medium" htmlFor="dietary_info">
                Dietary Info (comma separated)
              </label>
              <input
                id="dietary_info"
                type="text"
                name="dietary_info"
                className="w-full border p-2 rounded"
                value={formData.dietary_info}
                onChange={handleChange}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                id="is_available"
                type="checkbox"
                name="is_available"
                checked={formData.is_available}
                onChange={handleChange}
              />
              <label htmlFor="is_available">Available</label>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
            >
              Add Item
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddItemModal;


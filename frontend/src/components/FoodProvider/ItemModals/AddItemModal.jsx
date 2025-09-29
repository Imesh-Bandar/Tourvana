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
    dietary_info: ""
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  // Prepare payload safely
  const payload = {
    ...formData,
    price: Number(formData.price) || 0, // fallback if empty or invalid
    ingredients: formData.ingredients
      ? formData.ingredients.split(",").map(i => i.trim()).filter(Boolean)
      : [],
    dietary_info: formData.dietary_info
      ? formData.dietary_info.split(",").map(d => d.trim()).filter(Boolean)
      : [],
  };

  try {
    const res = await fetch("http://localhost:8085/api/v1/food-provider/menu/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // Parse response safely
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
      onClose(); // Close modal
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
      <div className="bg-white p-6 rounded-xl w-full max-w-lg shadow-lg relative">
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          ✕
        </button>
        <h2 className="text-xl font-bold mb-4">Add New Food Item</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Food Name"
            className="w-full border p-2 rounded"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            className="w-full border p-2 rounded"
            value={formData.description}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="price"
            placeholder="Price"
            className="w-full border p-2 rounded"
            value={formData.price}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="category"
            placeholder="Category (e.g., dessert)"
            className="w-full border p-2 rounded"
            value={formData.category}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="image_url"
            placeholder="Image URL"
            className="w-full border p-2 rounded"
            value={formData.image_url}
            onChange={handleChange}
          />
          <input
            type="text"
            name="ingredients"
            placeholder="Ingredients (comma separated)"
            className="w-full border p-2 rounded"
            value={formData.ingredients}
            onChange={handleChange}
          />
          <input
            type="text"
            name="dietary_info"
            placeholder="Dietary Info (comma separated)"
            className="w-full border p-2 rounded"
            value={formData.dietary_info}
            onChange={handleChange}
          />
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="is_available"
              checked={formData.is_available}
              onChange={handleChange}
            />
            <label>Available</label>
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
  );
}

export default AddItemModal;

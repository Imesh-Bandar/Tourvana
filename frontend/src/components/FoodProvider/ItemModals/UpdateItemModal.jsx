import React, { useState, useEffect } from "react";

function UpdateItemModal({ isOpen, onClose, item, refresh }) {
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pre-fill form when item changes
  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || "",
        description: item.description || "",
        price: item.price ? parseFloat(item.price.toString()) : "",
        category: item.category || "",
        image_url: item.image_url || "",
        is_available: item.is_available ?? true,
        ingredients: Array.isArray(item.ingredients) ? item.ingredients.join(", ") : "",
        dietary_info: Array.isArray(item.dietary_info) ? item.dietary_info.join(", ") : "",
      });
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      ...formData,
      price: Number(formData.price),
      ingredients: formData.ingredients.split(",").map((i) => i.trim()),
      dietary_info: formData.dietary_info.split(",").map((d) => d.trim()),
    };

    try {
      const res = await fetch(
        `http://localhost:8085/api/v1/food-provider/menu/update/${item._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to update item");
        console.error("Update error:", data);
      } else {
        console.log("Item updated:", data);
        refresh(); // Refresh table
        onClose(); // Close modal
      }
    } catch (err) {
      console.error("Network error:", err);
      setError("Network error while updating item");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 overflow-auto">
      <div className="bg-white p-6 rounded-xl w-full max-w-lg shadow-lg relative max-h-[90vh] overflow-y-auto">
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          ✕
        </button>
        <h2 className="text-xl font-bold mb-4">Update Food Item</h2>

        {error && <p className="text-red-600 mb-2">{error}</p>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/** Food Name */}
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
              required
            />
          </div>

          {/** Description */}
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
              required
            />
          </div>

          {/** Price */}
          <div>
            <label className="block mb-1 font-medium" htmlFor="price">
              Price
            </label>
            <input
              id="price"
              type="number"
              name="price"
              className="w-full border p-2 rounded"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          {/** Category */}
          <div>
            <label className="block mb-1 font-medium" htmlFor="category">
              Category
            </label>
            <input
              id="category"
              type="text"
              name="category"
              className="w-full border p-2 rounded"
              value={formData.category}
              onChange={handleChange}
              required
            />
          </div>

          {/** Image URL */}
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
          </div>

          {/** Ingredients */}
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

          {/** Dietary Info */}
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

          {/** Available Checkbox */}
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
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Item"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default UpdateItemModal;

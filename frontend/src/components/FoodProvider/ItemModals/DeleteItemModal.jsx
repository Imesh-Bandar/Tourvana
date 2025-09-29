import React, { useState } from "react";

function DeleteItemModal({ isOpen, onClose, item, refresh }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !item) return null;

  const handleDelete = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `http://localhost:8085/api/v1/food-provider/menu/delete/${item._id}`,
        {
          method: "DELETE",
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to delete item");
        console.error("Delete error:", data);
      } else {
        console.log("Item deleted:", data);
        refresh(); // refresh the table after deletion
        onClose(); // close modal
      }
    } catch (err) {
      console.error("Network error:", err);
      setError("Network error while deleting item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-lg relative">
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
          onClick={onClose}
        >
          ✕
        </button>
        <h2 className="text-xl font-bold mb-4">Delete Food Item</h2>
        <p className="mb-4">
          Are you sure you want to delete <strong>{item.name}</strong>?
        </p>

        {error && <p className="text-red-600 mb-2">{error}</p>}

        <div className="flex justify-end space-x-2">
          <button
            className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteItemModal;

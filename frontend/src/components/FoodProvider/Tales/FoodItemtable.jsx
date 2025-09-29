import React, { useState, useEffect } from "react";
import UpdateItemModal from "../ItemModals/UpdateItemModal";
import DeleteItemModal from "../ItemModals/DeleteItemModal";

function FoodItemTable() {
  const [foodItems, setFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For modals
  const [selectedItem, setSelectedItem] = useState(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Fetch all food items
  const fetchFoodItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:8085/api/v1/food-provider/menu/all");

      if (!res.ok) {
        const text = await res.text();
        console.error("Error fetching food items:", text);
        setFoodItems([]);
        setError("Failed to fetch food items");
        return;
      }

      const data = await res.json();
      if (Array.isArray(data?.data)) {
        setFoodItems(data.data);
      } else {
        console.warn("Unexpected data format:", data);
        setFoodItems([]);
      }
    } catch (err) {
      console.error("Network error fetching food items:", err);
      setError("Network error while fetching food items");
      setFoodItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoodItems();
  }, []);

  if (loading) return <div className="p-6">Loading food items...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Your Food Items</h1>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-lg shadow-md">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="py-2 px-4">Name</th>
              <th className="py-2 px-4">Category</th>
              <th className="py-2 px-4">Price</th>
              <th className="py-2 px-4">Available</th>
              <th className="py-2 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {foodItems.length > 0 ? (
              foodItems.map((item) => (
                <tr key={item?._id} className="border-b">
                  <td className="py-2 px-4">{item?.name || "-"}</td>
                  <td className="py-2 px-4">{item?.category || "-"}</td>
                   <td className="py-2 px-4">
    ${item?.price ? parseFloat(item.price.toString()).toFixed(2) : "-"}
  </td>
                  <td className="py-2 px-4">{item?.is_available ? "Yes" : "No"}</td>
                  <td className="py-2 px-4 space-x-2">
                    <button
                      className="bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                      onClick={() => {
                        setSelectedItem(item);
                        setIsUpdateModalOpen(true);
                      }}
                    >
                      Update
                    </button>
                    <button
                      className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                      onClick={() => {
                        setSelectedItem(item);
                        setIsDeleteModalOpen(true);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-4">
                  No food items found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {isUpdateModalOpen && selectedItem && (
        <UpdateItemModal
          isOpen={isUpdateModalOpen}
          onClose={() => setIsUpdateModalOpen(false)}
          item={selectedItem}
          refresh={fetchFoodItems}
        />
      )}

      {isDeleteModalOpen && selectedItem && (
        <DeleteItemModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          item={selectedItem}
          refresh={fetchFoodItems}
        />
      )}
    </div>
  );
}

export default FoodItemTable;

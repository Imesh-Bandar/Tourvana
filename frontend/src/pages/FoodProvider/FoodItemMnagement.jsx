import React, { useState } from "react";
import Sidebar from "../../components/common/SideNav/SideNav";
import AddItemModal from "../../components/FoodProvider/ItemModals/AddItemModal";
import FoodItemTable from "../../components/FoodProvider/Tales/FoodItemtable";

function FoodItemManagement() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 ml-64 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Food Item Management</h1>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            onClick={() => setIsModalOpen(true)}
          >
            Add Item
          </button>
        </div>

        {/* Food Items Table */}
        <FoodItemTable />
      </div>

      {/* Modal */}
      <AddItemModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default FoodItemManagement;

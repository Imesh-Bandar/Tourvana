import React, { useState } from "react";
import Sidebar from "../../components/common/SideNav/SideNav";
import AddItemModal from "../../components/FoodProvider/ItemModals/AddItemModal";

function FoodProviderDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 ml-64 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Food Provider Dashboard</h1>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            onClick={() => setIsModalOpen(true)}
          >
            Add Item
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl shadow-md">Stat Card 1</div>
          <div className="p-6 bg-white rounded-xl shadow-md">Stat Card 2</div>
          <div className="p-6 bg-white rounded-xl shadow-md">Stat Card 3</div>
        </div>
      </div>

      {/* Modal */}
      <AddItemModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}

export default FoodProviderDashboard;

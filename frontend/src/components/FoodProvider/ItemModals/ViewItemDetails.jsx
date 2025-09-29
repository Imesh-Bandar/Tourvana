import React from "react";

function ViewItemDetails({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl shadow-lg relative max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold">{item.name}</h2>
          <button
            className="text-gray-500 hover:text-gray-800 text-xl"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Image */}
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-64 object-cover rounded-lg shadow"
              onError={(e) => (e.target.src = "https://via.placeholder.com/400")}
            />
          ) : (
            <div className="w-full h-64 bg-gray-200 flex items-center justify-center rounded-lg">
              <span className="text-gray-500">No Image Available</span>
            </div>
          )}

          {/* Description */}
          <p className="text-gray-700">{item.description}</p>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-medium">Price:</p>
              <p className="text-green-600 font-semibold">
                ${Number(item.price).toFixed(2)}
              </p>
            </div>

            <div>
              <p className="font-medium">Category:</p>
              <p>{item.category}</p>
            </div>

            <div>
              <p className="font-medium">Available:</p>
              <p
                className={`${
                  item.is_available ? "text-green-600" : "text-red-600"
                } font-semibold`}
              >
                {item.is_available ? "Yes" : "No"}
              </p>
            </div>
          </div>

          {/* Ingredients */}
          {item.ingredients && item.ingredients.length > 0 && (
            <div>
              <p className="font-medium mb-1">Ingredients:</p>
              <ul className="list-disc list-inside text-gray-700">
                {item.ingredients.map((ing, idx) => (
                  <li key={idx}>{ing}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Dietary Info */}
          {item.dietary_info && item.dietary_info.length > 0 && (
            <div>
              <p className="font-medium mb-1">Dietary Info:</p>
              <ul className="list-disc list-inside text-gray-700">
                {item.dietary_info.map((diet, idx) => (
                  <li key={idx}>{diet}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewItemDetails;


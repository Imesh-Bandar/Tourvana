import React from 'react';

const RoleSelection = ({ formData, setFormData }) => {
  const roles = [
    { value: 'tourist', label: 'Tourist', icon: '🧳' },
    { value: 'food_provider', label: 'Food Provider', icon: '🍽️' },
    { value: 'hotel_manager', label: 'Hotel Manager', icon: '🏨' },
    { value: 'event_manager', label: 'Event Provider', icon: '🎉' },
    { value: 'tour_guide', label: 'Tour Guide', icon: '🗺️' },
  ];

  const handleRoleSelect = (roleValue) => {
    setFormData(prev => ({ ...prev, role: roleValue }));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {roles.map((role) => (
          <button
            key={role.value}
            type="button"
            onClick={() => handleRoleSelect(role.value)}
            className={`p-6 border-2 rounded-lg text-center transition-all ${
              formData.role === role.value
                ? 'border-cyan-600 bg-cyan-50'
                : 'border-gray-200 hover:border-cyan-300'
            }`}
          >
            <div className="text-4xl mb-2">{role.icon}</div>
            <div className="font-medium text-gray-900">{role.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default RoleSelection;
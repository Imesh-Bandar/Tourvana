import React from 'react';
import { useAuth } from '../../../context/AuthContext';

const SettingsPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          </div>
          
          <div className="px-6 py-6">
            <div className="text-center">
              <div className="text-6xl mb-4">⚙️</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Settings Coming Soon</h2>
              <p className="text-gray-600 mb-4">
                We're working on bringing you more customization options.
              </p>
              <p className="text-sm text-gray-500">
                For now, you can manage your profile information from the profile page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
import React, { useState, useEffect } from 'react';
import api from '../services/api';

const TestAPI = () => {
  const [providers, setProviders] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    testAPIs();
  }, []);

  const testAPIs = async () => {
    try {
      setLoading(true);
      setError(null);

      // Test food providers API
      console.log('Testing food providers API...');
      const providersData = await api.getFoodProviders();
      console.log('Food providers:', providersData);
      setProviders(providersData.data || providersData);

      // Test food packages API
      console.log('Testing food packages API...');
      const packagesData = await api.getFoodPackages();
      console.log('Food packages:', packagesData);
      setPackages(packagesData.data || packagesData);

    } catch (err) {
      console.error('API Test Error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <h2 className="text-2xl font-bold mb-4">Testing APIs...</h2>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold mb-6">API Test Results</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Food Providers */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Food Providers ({providers.length})</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {providers.map((provider, index) => (
              <div key={provider._id || provider.id || index} className="bg-white p-4 rounded-lg shadow border">
                <h4 className="font-semibold">{provider.name || provider.restaurant_name}</h4>
                <p className="text-sm text-gray-600">{provider.description || provider.about}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Location: {provider.city || provider.location}
                </p>
                <p className="text-xs text-gray-500">
                  Rating: {provider.rating || 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Food Packages */}
        <div>
          <h3 className="text-xl font-semibold mb-4">Food Packages ({packages.length})</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {packages.map((pkg, index) => (
              <div key={pkg._id || pkg.id || index} className="bg-white p-4 rounded-lg shadow border">
                <h4 className="font-semibold">{pkg.package_name || pkg.name}</h4>
                <p className="text-sm text-gray-600">{pkg.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Price: ${pkg.price || pkg.total_price || 'N/A'}
                </p>
                <p className="text-xs text-gray-500">
                  Provider: {pkg.provider_name || pkg.food_provider_name || 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          onClick={testAPIs}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
        >
          Retry API Test
        </button>
      </div>
    </div>
  );
};

export default TestAPI;
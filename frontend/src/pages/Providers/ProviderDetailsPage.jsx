import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAPI } from '../../hooks/useAPI';
import ProviderCard from '../../components/Cards/ProviderCard';

const ProviderDetailsPage = () => {
  const { provider_type, providerId } = useParams();
  const { getProviderDetails } = useAPI();
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      const data = await getProviderDetails(providerId);
      if (data) setProvider(data);
    };
    fetchDetails();
  }, [providerId, getProviderDetails]);

  if (!provider) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProviderCard provider={provider} showDetails={true} />
        {/* TODO: Detailed info and items list */}
      </div>
    </div>
  );
};

export default ProviderDetailsPage;
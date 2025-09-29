import React from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';

const ProviderDetails: React.FC = () => {
  const { id } = useParams();

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => window.history.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Provider Details</h1>
        <p className="mt-2 text-gray-600">
          Provider ID: {id}
        </p>
      </div>
      
      <Card>
        <CardContent className="p-12 text-center">
          <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Provider Details page coming soon...</p>
          <p className="text-sm text-gray-500">
            This will show detailed information about tour guides, hotels, restaurants, etc.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProviderDetails;
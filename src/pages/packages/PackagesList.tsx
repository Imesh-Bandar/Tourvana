import React from 'react';
import { Plus } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

const PackagesList: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hotel Packages</h1>
          <p className="mt-2 text-gray-600">
            Manage your hotel packages and special offers
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Package
        </Button>
      </div>
      
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-gray-600 mb-4">Package management coming soon...</p>
          <p className="text-sm text-gray-500">
            This will allow hotel managers to create and manage special packages and deals
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PackagesList;
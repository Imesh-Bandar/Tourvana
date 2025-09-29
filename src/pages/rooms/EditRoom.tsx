import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Button from '@/components/ui/Button';

const EditRoom: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => navigate('/rooms')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Rooms
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Edit Room</h1>
        <p className="mt-2 text-gray-600">
          Room ID: {id}
        </p>
      </div>
      
      <div className="text-center py-12">
        <p className="text-gray-600">Edit Room functionality coming soon...</p>
        <p className="text-sm text-gray-500 mt-2">Similar to CreateRoom but with pre-populated data</p>
      </div>
    </div>
  );
};

export default EditRoom;
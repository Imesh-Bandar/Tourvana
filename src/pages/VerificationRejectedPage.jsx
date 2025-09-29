import React from 'react';
import { Link } from 'react-router-dom';
import { XCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export const VerificationRejectedPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card className="text-center">
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-red-100 mb-6">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Verification Rejected
          </h1>
          
          <p className="text-gray-600 mb-6">
            Unfortunately, your {user?.primary_role?.replace('_', ' ')} account verification was rejected. 
            Please review your information and resubmit your application.
          </p>
          
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-sm text-red-800">
              <strong>Common reasons for rejection:</strong>
            </p>
            <ul className="text-sm text-red-700 mt-2 list-disc list-inside text-left">
              <li>Incomplete or incorrect information</li>
              <li>Invalid license or certification documents</li>
              <li>Insufficient experience or qualifications</li>
              <li>Poor quality portfolio or references</li>
            </ul>
          </div>
          
          <div className="space-y-3">
            <Link to="/profile" className="block">
              <Button className="w-full">
                <RefreshCw className="h-4 w-4 mr-2" />
                Update & Resubmit
              </Button>
            </Link>
            <Link to="/" className="block">
              <Button variant="outline" className="w-full">Continue as Customer</Button>
            </Link>
          </div>
          
          <p className="text-sm text-gray-500 mt-4">
            Need assistance? Contact our support team at support@tourvana.com
          </p>
        </Card>
      </div>
    </div>
  );
};
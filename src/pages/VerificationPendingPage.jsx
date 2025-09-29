import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export const VerificationPendingPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <Card className="text-center">
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-yellow-100 mb-6">
            <Clock className="h-10 w-10 text-yellow-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Verification Pending
          </h1>
          
          <p className="text-gray-600 mb-6">
            Your {user?.primary_role?.replace('_', ' ')} account is currently under review. 
            Our administrators will verify your information and approve your account within 24-48 hours.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
            <div className="flex items-center">
              <Mail className="h-5 w-5 text-blue-600 mr-2" />
              <p className="text-sm text-blue-800">
                You'll receive an email notification once your account is approved.
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            <Link to="/" className="block">
              <Button className="w-full">Browse as Customer</Button>
            </Link>
            <Link to="/profile" className="block">
              <Button variant="outline" className="w-full">Update Profile</Button>
            </Link>
          </div>
          
          <p className="text-sm text-gray-500 mt-4">
            Need help? Contact our support team at support@tourvana.com
          </p>
        </Card>
      </div>
    </div>
  );
};
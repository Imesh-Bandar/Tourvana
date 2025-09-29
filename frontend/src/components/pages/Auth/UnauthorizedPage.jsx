import React from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaArrowLeft, FaHome } from 'react-icons/fa';
import { useAuth } from '../../../contexts/AuthContext';

function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          {/* Warning Icon */}
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
            <FaExclamationTriangle className="h-8 w-8 text-red-600" />
          </div>

          {/* Header */}
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Access Denied
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            You don't have permission to access this resource
          </p>
        </div>

        {/* Content Card */}
        <div className="bg-white p-8 rounded-xl shadow-lg space-y-6">
          <div className="text-center space-y-4">
            <p className="text-gray-700">
              This page requires specific permissions that your current account doesn't have.
            </p>

            {user && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">
                  You are currently signed in as:
                </p>
                <p className="font-medium text-gray-900">{user.name}</p>
                <p className="text-sm text-gray-600">
                  Role: <span className="font-medium capitalize">{user.role?.replace('_', ' ')}</span>
                </p>
              </div>
            )}

            <p className="text-sm text-gray-600">
              If you believe this is an error, please contact your administrator or try signing in with a different account.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link
              to="/"
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
            >
              <FaHome className="mr-2 h-4 w-4" />
              Go to Home
            </Link>

            <button
              onClick={() => window.history.back()}
              className="w-full flex justify-center items-center py-3 px-4 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
            >
              <FaArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </button>
          </div>
        </div>

        {/* Help Text */}
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Need help? Contact support at{' '}
            <a href="mailto:support@tourvana.com" className="text-blue-600 hover:text-blue-500">
              support@tourvana.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default UnauthorizedPage;
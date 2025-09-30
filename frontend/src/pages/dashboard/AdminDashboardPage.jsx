import React from 'react';
import AdminDashboard from '../../components/dashboard/AdminDashboard';
import DashboardHeader from '../../components/layout/DashboardHeader';

const AdminDashboardPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      <AdminDashboard />
    </div>
  );
};

export default AdminDashboardPage;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import ProfileEdit from '../../components/Profile/ProfileEdit';

const UnifiedProfilePage = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user: authUser, updateUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            setLoading(true);
            const response = await authAPI.getCurrentUser();
            if (response.success) {
                setUser(response.user);
            } else {
                setError('Failed to load profile');
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            setError('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (updatedUser) => {
        setUser(updatedUser);
        updateUser(updatedUser);
        // Navigate back to dashboard
        const dashboardRoutes = {
            tourist: '/tourist/dashboard',
            tour_guide: '/tour-guide/dashboard',
            food_provider: '/food-provider/dashboard',
            event_manager: '/event-manager/dashboard',
            hotel_manager: '/hotel-manager/dashboard',
            admin: '/admin/dashboard'
        };
        navigate(dashboardRoutes[updatedUser.role] || '/');
    };

    const handleCancel = () => {
        // Navigate back to dashboard
        const dashboardRoutes = {
            tourist: '/tourist/dashboard',
            tour_guide: '/tour-guide/dashboard',
            food_provider: '/food-provider/dashboard',
            event_manager: '/event-manager/dashboard',
            hotel_manager: '/hotel-manager/dashboard',
            admin: '/admin/dashboard'
        };
        navigate(dashboardRoutes[authUser?.role] || '/');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                        onClick={fetchUserProfile}
                        className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <ProfileEdit
                    user={user}
                    onUpdate={handleProfileUpdate}
                    onCancel={handleCancel}
                />
            </div>
        </div>
    );
};

export default UnifiedProfilePage;

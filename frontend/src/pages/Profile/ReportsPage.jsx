import React, { useState } from 'react';
import {
    Box,
    Typography,
    Tabs,
    Tab,
    Container,
    Paper
} from '@mui/material';
import { AssessmentOutlined, MonetizationOnOutlined } from '@mui/icons-material';
import BookingReport from '../../components/Reports/BookingReport';
import IncomeReport from '../../components/Reports/IncomeReport';
import useAuth from '../../hooks/useAuth';
import { Navigate } from 'react-router-dom';

/**
 * Provider Reports Page
 * Handles reports for tour guides, hotel managers, event managers, and food providers
 */
const ReportsPage = () => {
    const [activeTab, setActiveTab] = useState(0);
    const { isAuthenticated, user } = useAuth();

    // Check if user is logged in and is a provider
    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    const isProvider = ['tour_guide', 'hotel_manager', 'event_manager', 'food_provider'].includes(user?.primary_role);

    if (!isProvider) {
        return <Navigate to="/dashboard" />;
    }

    // Handle tab change
    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
    };

    return (
        <Container maxWidth="xl">
            <Box sx={{ py: 4 }}>
                <Typography variant="h4" fontWeight={600} sx={{ mb: 3 }}>
                    Provider Reports
                </Typography>

                <Paper sx={{ mb: 4 }}>
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        variant="fullWidth"
                        indicatorColor="primary"
                        textColor="primary"
                    >
                        <Tab
                            label="Booking Reports"
                            icon={<AssessmentOutlined />}
                            iconPosition="start"
                        />
                        <Tab
                            label="Income Reports"
                            icon={<MonetizationOnOutlined />}
                            iconPosition="start"
                        />
                    </Tabs>
                </Paper>

                {/* Tab Panels */}
                {activeTab === 0 && <BookingReport />}
                {activeTab === 1 && <IncomeReport />}
            </Box>
        </Container>
    );
};

export default ReportsPage;
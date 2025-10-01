import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Card,
    CardContent,
    Alert,
    CircularProgress,
    Divider
} from '@mui/material';
import {
    DownloadOutlined,
    FilterAltOutlined,
    DateRangeOutlined,
    RefreshOutlined,
    TrendingUpOutlined
} from '@mui/icons-material';
import useProviderReports from '../../hooks/useProviderReports';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

/**
 * Income Report Component for Providers
 */
const IncomeReport = () => {
    // Get report functions from custom hook
    const {
        incomeReports,
        fetchIncomeReports,
        getIncomeReportDownloadUrl
    } = useProviderReports();

    // State for filters
    const [filters, setFilters] = useState({
        startDate: null,
        endDate: null,
        groupBy: 'month'
    });

    const [showFilters, setShowFilters] = useState(false);
    const [filterApplied, setFilterApplied] = useState(false);

    // Fetch reports on component mount
    useEffect(() => {
        fetchReports();
    }, []);

    // Convert filters to API parameters
    const getQueryParams = () => {
        const params = { ...filters };

        // Format dates for API
        if (params.startDate) {
            params.startDate = format(params.startDate, 'yyyy-MM-dd');
        }

        if (params.endDate) {
            params.endDate = format(params.endDate, 'yyyy-MM-dd');
        }

        return params;
    };

    // Handle applying filters
    const handleApplyFilters = () => {
        fetchReports();
        setFilterApplied(true);
    };

    // Handle resetting filters
    const handleResetFilters = () => {
        setFilters({
            startDate: null,
            endDate: null,
            groupBy: 'month'
        });
        setFilterApplied(false);
        fetchReports({
            groupBy: 'month'
        });
    };

    // Handle filter changes
    const handleFilterChange = (field, value) => {
        setFilters(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Fetch reports with current filters
    const fetchReports = async (overrideParams = null) => {
        try {
            const params = overrideParams || getQueryParams();
            await fetchIncomeReports(params);
        } catch (error) {
            console.error('Error fetching reports:', error);
        }
    };

    // Generate CSV download URL
    const handleDownloadCSV = () => {
        const url = getIncomeReportDownloadUrl(getQueryParams());
        window.open(url, '_blank');
    };

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return format(new Date(dateString), 'MMM dd, yyyy');
    };

    // Format period for display based on groupBy
    const formatPeriod = (period) => {
        if (!period) return 'N/A';

        switch (filters.groupBy) {
            case 'day':
                // YYYY-MM-DD format
                return format(new Date(period), 'MMM dd, yyyy');
            case 'month':
                // YYYY-MM format
                const [year, month] = period.split('-');
                return `${new Date(year, month - 1).toLocaleString('default', { month: 'long' })} ${year}`;
            case 'year':
                // YYYY format
                return period;
            default:
                return period;
        }
    };

    // Prepare chart data
    const chartData = incomeReports.data?.revenue_by_period?.map(item => ({
        name: formatPeriod(item.period),
        revenue: item.revenue,
        bookings: item.bookings
    })) || [];

    return (
        <Box sx={{ mt: 2, mb: 4 }}>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
                Income Reports
            </Typography>

            {/* Filters */}
            <Paper sx={{ mb: 3, p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">
                        <FilterAltOutlined sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Report Filters
                    </Typography>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                    </Button>
                </Box>

                {showFilters && (
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} sm={6} md={4}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="Start Date"
                                    value={filters.startDate}
                                    onChange={(newValue) => handleFilterChange('startDate', newValue)}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    maxDate={filters.endDate || undefined}
                                />
                            </LocalizationProvider>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <DatePicker
                                    label="End Date"
                                    value={filters.endDate}
                                    onChange={(newValue) => handleFilterChange('endDate', newValue)}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    minDate={filters.startDate || undefined}
                                />
                            </LocalizationProvider>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <FormControl fullWidth>
                                <InputLabel>Group By</InputLabel>
                                <Select
                                    value={filters.groupBy}
                                    label="Group By"
                                    onChange={(e) => handleFilterChange('groupBy', e.target.value)}
                                >
                                    <MenuItem value="day">Daily</MenuItem>
                                    <MenuItem value="month">Monthly</MenuItem>
                                    <MenuItem value="year">Yearly</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <Button
                                variant="outlined"
                                color="error"
                                onClick={handleResetFilters}
                                startIcon={<RefreshOutlined />}
                            >
                                Reset
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleApplyFilters}
                                startIcon={<FilterAltOutlined />}
                            >
                                Apply Filters
                            </Button>
                        </Grid>
                    </Grid>
                )}
            </Paper>

            {/* Stats Cards */}
            {incomeReports.data && (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={6} md={4}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Total Revenue
                                </Typography>
                                <Typography variant="h4">
                                    ${incomeReports.data.total_revenue?.toFixed(2) || '0.00'}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                    From {incomeReports.data.time_period?.start ? formatDate(incomeReports.data.time_period.start) : 'N/A'} to {incomeReports.data.time_period?.end ? formatDate(incomeReports.data.time_period.end) : 'N/A'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Total Bookings
                                </Typography>
                                <Typography variant="h4">
                                    {incomeReports.data.total_bookings || 0}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                    Completed bookings only
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Average Booking Value
                                </Typography>
                                <Typography variant="h4">
                                    ${incomeReports.data.average_booking_value?.toFixed(2) || '0.00'}
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                    Per completed booking
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* Revenue Chart */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">
                        <TrendingUpOutlined sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Revenue Trend
                    </Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<DownloadOutlined />}
                        onClick={handleDownloadCSV}
                    >
                        Download CSV
                    </Button>
                </Box>

                {incomeReports.loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : incomeReports.error ? (
                    <Box sx={{ p: 2 }}>
                        <Alert severity="error">{incomeReports.error}</Alert>
                    </Box>
                ) : chartData.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="body1">No income data found</Typography>
                        {filterApplied && (
                            <Button
                                sx={{ mt: 2 }}
                                variant="outlined"
                                onClick={handleResetFilters}
                            >
                                Clear Filters
                            </Button>
                        )}
                    </Box>
                ) : (
                    <Box sx={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={chartData}
                                margin={{
                                    top: 5,
                                    right: 30,
                                    left: 20,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis yAxisId="left" />
                                <YAxis yAxisId="right" orientation="right" />
                                <Tooltip />
                                <Legend />
                                <Line
                                    yAxisId="left"
                                    type="monotone"
                                    dataKey="revenue"
                                    name="Revenue ($)"
                                    stroke="#8884d8"
                                    activeDot={{ r: 8 }}
                                />
                                <Line
                                    yAxisId="right"
                                    type="monotone"
                                    dataKey="bookings"
                                    name="Bookings"
                                    stroke="#82ca9d"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </Box>
                )}
            </Paper>

            {/* Income Table */}
            <Paper sx={{ width: '100%' }}>
                <Box sx={{ p: 2, borderBottom: '1px solid #eee' }}>
                    <Typography variant="h6">Income Details</Typography>
                </Box>

                {incomeReports.loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : incomeReports.error ? (
                    <Box sx={{ p: 2 }}>
                        <Alert severity="error">{incomeReports.error}</Alert>
                    </Box>
                ) : chartData.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="body1">No income data found</Typography>
                    </Box>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Period</TableCell>
                                    <TableCell align="right">Bookings</TableCell>
                                    <TableCell align="right">Revenue</TableCell>
                                    <TableCell align="right">Average Value</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {incomeReports.data.revenue_by_period.map((period) => (
                                    <TableRow key={period.period}>
                                        <TableCell>{formatPeriod(period.period)}</TableCell>
                                        <TableCell align="right">{period.bookings}</TableCell>
                                        <TableCell align="right">${period.revenue.toFixed(2)}</TableCell>
                                        <TableCell align="right">
                                            ${(period.revenue / period.bookings).toFixed(2)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {/* Summary row */}
                                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                    <TableCell><strong>Total</strong></TableCell>
                                    <TableCell align="right"><strong>{incomeReports.data.total_bookings}</strong></TableCell>
                                    <TableCell align="right"><strong>${incomeReports.data.total_revenue.toFixed(2)}</strong></TableCell>
                                    <TableCell align="right"><strong>${incomeReports.data.average_booking_value.toFixed(2)}</strong></TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Paper>
        </Box>
    );
};

export default IncomeReport;
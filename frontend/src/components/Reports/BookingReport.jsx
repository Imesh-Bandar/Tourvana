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
    TablePagination,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Card,
    CardContent,
    Chip,
    Stack,
    Alert,
    CircularProgress,
    Divider
} from '@mui/material';
import {
    DownloadOutlined,
    FilterAltOutlined,
    DateRangeOutlined,
    SortOutlined,
    RefreshOutlined
} from '@mui/icons-material';
import useProviderReports from '../../hooks/useProviderReports';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';

/**
 * Booking Report Component for Providers
 */
const BookingReport = () => {
    // Get report functions from custom hook
    const {
        bookingReports,
        fetchBookingReports,
        getBookingReportDownloadUrl
    } = useProviderReports();

    // State for filters and pagination
    const [filters, setFilters] = useState({
        startDate: null,
        endDate: null,
        status: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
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
            status: '',
            sortBy: 'createdAt',
            sortOrder: 'desc'
        });
        setFilterApplied(false);
        fetchReports({
            sortBy: 'createdAt',
            sortOrder: 'desc'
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
            await fetchBookingReports(params);
        } catch (error) {
            console.error('Error fetching reports:', error);
        }
    };

    // Handle page change
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    // Handle rows per page change
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    // Generate CSV download URL
    const handleDownloadCSV = () => {
        const url = getBookingReportDownloadUrl(getQueryParams());
        window.open(url, '_blank');
    };

    // Filter bookings for current page
    const displayedBookings = bookingReports.data?.bookings
        ? bookingReports.data.bookings.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
        : [];

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return format(new Date(dateString), 'MMM dd, yyyy');
    };

    // Get status color for chip
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return 'success';
            case 'confirmed':
                return 'primary';
            case 'pending':
                return 'warning';
            case 'cancelled':
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <Box sx={{ mt: 2, mb: 4 }}>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
                Booking Reports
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
                        <Grid item xs={12} sm={6} md={3}>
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
                        <Grid item xs={12} sm={6} md={3}>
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
                        <Grid item xs={12} sm={6} md={2}>
                            <FormControl fullWidth>
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={filters.status}
                                    label="Status"
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                >
                                    <MenuItem value="">All</MenuItem>
                                    <MenuItem value="pending">Pending</MenuItem>
                                    <MenuItem value="confirmed">Confirmed</MenuItem>
                                    <MenuItem value="completed">Completed</MenuItem>
                                    <MenuItem value="cancelled">Cancelled</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6} md={2}>
                            <FormControl fullWidth>
                                <InputLabel>Sort By</InputLabel>
                                <Select
                                    value={filters.sortBy}
                                    label="Sort By"
                                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                                >
                                    <MenuItem value="createdAt">Date Created</MenuItem>
                                    <MenuItem value="totalAmount">Amount</MenuItem>
                                    <MenuItem value="status">Status</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6} md={2}>
                            <FormControl fullWidth>
                                <InputLabel>Sort Order</InputLabel>
                                <Select
                                    value={filters.sortOrder}
                                    label="Sort Order"
                                    onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                                >
                                    <MenuItem value="asc">Ascending</MenuItem>
                                    <MenuItem value="desc">Descending</MenuItem>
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
            {bookingReports.data?.stats && (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Total Bookings
                                </Typography>
                                <Typography variant="h4">
                                    {bookingReports.data.stats.total_bookings}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Total Revenue
                                </Typography>
                                <Typography variant="h4">
                                    ${bookingReports.data.stats.total_revenue.toFixed(2)}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Completed Bookings
                                </Typography>
                                <Typography variant="h4">
                                    {bookingReports.data.stats.status_counts.completed}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" gutterBottom>
                                    Pending Bookings
                                </Typography>
                                <Typography variant="h4">
                                    {bookingReports.data.stats.status_counts.pending}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* Report Table */}
            <Paper sx={{ width: '100%', mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderBottom: '1px solid #eee' }}>
                    <Typography variant="h6">Booking Details</Typography>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<DownloadOutlined />}
                        onClick={handleDownloadCSV}
                    >
                        Download CSV
                    </Button>
                </Box>

                {bookingReports.loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : bookingReports.error ? (
                    <Box sx={{ p: 2 }}>
                        <Alert severity="error">{bookingReports.error}</Alert>
                    </Box>
                ) : bookingReports.data?.bookings?.length === 0 ? (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                        <Typography variant="body1">No booking data found</Typography>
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
                    <>
                        <TableContainer>
                            <Table sx={{ minWidth: 700 }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Customer</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="right">Amount</TableCell>
                                        <TableCell>Payment Status</TableCell>
                                        <TableCell>Details</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {displayedBookings.map((booking) => (
                                        <TableRow key={booking.id}>
                                            <TableCell component="th" scope="row">
                                                {booking.id.substring(0, 8)}...
                                            </TableCell>
                                            <TableCell>{formatDate(booking.created_at)}</TableCell>
                                            <TableCell>{booking.customer_name}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={booking.status}
                                                    color={getStatusColor(booking.status)}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell align="right">${booking.total_price?.toFixed(2) || '0.00'}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={booking.payment_status}
                                                    color={booking.payment_status === 'paid' ? 'success' : 'warning'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {booking.trip_name && <span>Trip: {booking.trip_name}</span>}
                                                {booking.room_type && <span>Room: {booking.room_type}</span>}
                                                {booking.event_name && <span>Event: {booking.event_name}</span>}
                                                {booking.items && <span>Items: {booking.items}</span>}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination
                            rowsPerPageOptions={[5, 10, 25]}
                            component="div"
                            count={bookingReports.data?.bookings?.length || 0}
                            rowsPerPage={rowsPerPage}
                            page={page}
                            onPageChange={handleChangePage}
                            onRowsPerPageChange={handleChangeRowsPerPage}
                        />
                    </>
                )}
            </Paper>

            {/* Monthly Breakdown */}
            {bookingReports.data?.stats?.monthly_breakdown?.length > 0 && (
                <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                        Monthly Breakdown
                    </Typography>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Month</TableCell>
                                    <TableCell align="right">Bookings</TableCell>
                                    <TableCell align="right">Revenue</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {bookingReports.data.stats.monthly_breakdown.map((month) => (
                                    <TableRow key={month.month}>
                                        <TableCell>{month.month}</TableCell>
                                        <TableCell align="right">{month.count}</TableCell>
                                        <TableCell align="right">${month.revenue.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}
        </Box>
    );
};

export default BookingReport;
import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Container,
  Grid,
  Paper,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Person,
  Email,
  Phone,
  Business,
  Tour,
  Restaurant,
  Event,
  Hotel,
  Logout,
  Settings,
  Notifications,
  TrendingUp,
  Assignment,
  Star
} from '@mui/icons-material';

function EnhancedDashboard() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'tourist':
        return <Person className="text-green-600" />;
      case 'tour_guide':
        return <Tour className="text-blue-600" />;
      case 'food_provider':
        return <Restaurant className="text-orange-600" />;
      case 'event_manager':
        return <Event className="text-purple-600" />;
      case 'hotel_manager':
        return <Hotel className="text-teal-600" />;
      default:
        return <Person className="text-gray-600" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'tourist':
        return 'success';
      case 'tour_guide':
        return 'primary';
      case 'food_provider':
        return 'warning';
      case 'event_manager':
        return 'secondary';
      case 'hotel_manager':
        return 'info';
      default:
        return 'default';
    }
  };

  const getWelcomeMessage = (role) => {
    switch (role) {
      case 'tourist':
        return 'Welcome back! Ready to explore new adventures?';
      case 'tour_guide':
        return 'Welcome back! Ready to guide amazing tours?';
      case 'food_provider':
        return 'Welcome back! Ready to serve delicious experiences?';
      case 'event_manager':
        return 'Welcome back! Ready to create memorable events?';
      case 'hotel_manager':
        return 'Welcome back! Ready to provide excellent hospitality?';
      default:
        return 'Welcome back to Tovana!';
    }
  };

  const getDashboardStats = (role) => {
    // Mock data for different roles
    switch (role) {
      case 'tourist':
        return [
          { label: 'Trips Booked', value: '3', icon: <Assignment /> },
          { label: 'Reviews Given', value: '12', icon: <Star /> },
          { label: 'Saved Places', value: '8', icon: <TrendingUp /> }
        ];
      case 'tour_guide':
        return [
          { label: 'Tours Conducted', value: '45', icon: <Tour /> },
          { label: 'Average Rating', value: '4.8', icon: <Star /> },
          { label: 'Total Earnings', value: '$2,340', icon: <TrendingUp /> }
        ];
      case 'food_provider':
        return [
          { label: 'Orders Served', value: '156', icon: <Restaurant /> },
          { label: 'Menu Items', value: '24', icon: <Assignment /> },
          { label: 'Average Rating', value: '4.6', icon: <Star /> }
        ];
      case 'event_manager':
        return [
          { label: 'Events Organized', value: '18', icon: <Event /> },
          { label: 'Attendees', value: '1,200', icon: <Person /> },
          { label: 'Success Rate', value: '95%', icon: <TrendingUp /> }
        ];
      case 'hotel_manager':
        return [
          { label: 'Rooms Available', value: '32', icon: <Hotel /> },
          { label: 'Bookings', value: '89', icon: <Assignment /> },
          { label: 'Occupancy Rate', value: '78%', icon: <TrendingUp /> }
        ];
      default:
        return [];
    }
  };

  const getQuickActions = (role) => {
    switch (role) {
      case 'tourist':
        return [
          { label: 'Browse Tours', icon: <Tour /> },
          { label: 'View Bookings', icon: <Assignment /> },
          { label: 'Leave Review', icon: <Star /> }
        ];
      case 'tour_guide':
        return [
          { label: 'Create Tour', icon: <Tour /> },
          { label: 'Manage Bookings', icon: <Assignment /> },
          { label: 'Update Profile', icon: <Person /> }
        ];
      case 'food_provider':
        return [
          { label: 'Manage Menu', icon: <Restaurant /> },
          { label: 'View Orders', icon: <Assignment /> },
          { label: 'Update Hours', icon: <Settings /> }
        ];
      case 'event_manager':
        return [
          { label: 'Create Event', icon: <Event /> },
          { label: 'Manage Events', icon: <Assignment /> },
          { label: 'View Analytics', icon: <TrendingUp /> }
        ];
      case 'hotel_manager':
        return [
          { label: 'Manage Rooms', icon: <Hotel /> },
          { label: 'View Bookings', icon: <Assignment /> },
          { label: 'Update Facilities', icon: <Settings /> }
        ];
      default:
        return [];
    }
  };

  if (!user) {
    return (
      <Container>
        <Typography variant="h4" className="text-center mt-8">
          Loading...
        </Typography>
      </Container>
    );
  }

  const stats = getDashboardStats(user.primary_role);
  const quickActions = getQuickActions(user.primary_role);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Container maxWidth="lg" className="py-8">
        {/* Header */}
        <Paper elevation={3} className="p-6 mb-6 bg-white/90 backdrop-blur-sm">
          <Box className="flex items-center justify-between">
            <Box className="flex items-center space-x-4">
              <Avatar
                sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}
              >
                {getRoleIcon(user.primary_role)}
              </Avatar>
              <Box>
                <Typography variant="h4" className="font-bold text-gray-800">
                  Hello, {user.name}!
                </Typography>
                <Typography variant="body1" className="text-gray-600 mb-2">
                  {getWelcomeMessage(user.primary_role)}
                </Typography>
                <Chip 
                  label={user.primary_role.replace('_', ' ').toUpperCase()}
                  color={getRoleColor(user.primary_role)}
                  icon={getRoleIcon(user.primary_role)}
                />
              </Box>
            </Box>
            <Box>
              <IconButton color="primary" className="mr-2">
                <Notifications />
              </IconButton>
              <IconButton color="primary" className="mr-2">
                <Settings />
              </IconButton>
              <Button
                variant="outlined"
                color="error"
                startIcon={<Logout />}
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Box>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {/* User Info Card */}
          <Grid item xs={12} md={4}>
            <Card elevation={4} className="h-full">
              <CardContent>
                <Typography variant="h6" gutterBottom className="flex items-center">
                  <Person className="mr-2" />
                  Profile Information
                </Typography>
                <Divider className="mb-3" />
                <List dense>
                  <ListItem>
                    <ListItemIcon>
                      <Email />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Email" 
                      secondary={user.email}
                    />
                  </ListItem>
                  {user.contact_number && (
                    <ListItem>
                      <ListItemIcon>
                        <Phone />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Phone" 
                        secondary={user.contact_number}
                      />
                    </ListItem>
                  )}
                  <ListItem>
                    <ListItemIcon>
                      <Business />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Role" 
                      secondary={user.primary_role.replace('_', ' ').toUpperCase()}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Assignment />
                    </ListItemIcon>
                    <ListItemText 
                      primary="Status" 
                      secondary={
                        <Chip 
                          label={user.verification_status || 'Pending'}
                          color={user.verification_status === 'verified' ? 'success' : 'warning'}
                          size="small"
                        />
                      }
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Stats Cards */}
          <Grid item xs={12} md={8}>
            <Grid container spacing={2}>
              {stats.map((stat, index) => (
                <Grid item xs={12} sm={4} key={index}>
                  <Card elevation={4} className="text-center">
                    <CardContent>
                      <Box className="flex items-center justify-center mb-2">
                        {stat.icon}
                      </Box>
                      <Typography variant="h4" className="font-bold text-primary">
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" className="text-gray-600">
                        {stat.label}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Quick Actions */}
            <Card elevation={4} className="mt-4">
              <CardContent>
                <Typography variant="h6" gutterBottom className="flex items-center">
                  <DashboardIcon className="mr-2" />
                  Quick Actions
                </Typography>
                <Divider className="mb-3" />
                <Grid container spacing={2}>
                  {quickActions.map((action, index) => (
                    <Grid item xs={12} sm={4} key={index}>
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={action.icon}
                        className="py-3"
                      >
                        {action.label}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Activity */}
          <Grid item xs={12}>
            <Card elevation={4}>
              <CardContent>
                <Typography variant="h6" gutterBottom className="flex items-center">
                  <TrendingUp className="mr-2" />
                  Recent Activity
                </Typography>
                <Divider className="mb-3" />
                <Typography variant="body2" className="text-gray-600">
                  Your recent activities will appear here. Start using Tovana to see your activity history!
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </div>
  );
}

export default EnhancedDashboard;
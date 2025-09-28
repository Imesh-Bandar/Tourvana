import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Chip,
  Avatar
} from '@mui/material';
import {
  Person as TouristIcon,
  Restaurant as FoodIcon,
  Hotel as HotelIcon,
  Event as EventIcon,
  DirectionsWalk as GuideIcon
} from '@mui/icons-material';

const RoleSelector = ({ selectedRole, onRoleSelect, error }) => {
  const roles = [
    {
      id: 'tourist',
      name: 'Tourist',
      description: 'Explore destinations and book services',
      icon: <TouristIcon sx={{ fontSize: 40 }} />,
      color: '#2196F3'
    },
    {
      id: 'food-provider',
      name: 'Food Provider',
      description: 'Offer food services and packages',
      icon: <FoodIcon sx={{ fontSize: 40 }} />,
      color: '#FF9800'
    },
    {
      id: 'hotel-manager',
      name: 'Hotel Manager',
      description: 'Manage hotel bookings and services',
      icon: <HotelIcon sx={{ fontSize: 40 }} />,
      color: '#4CAF50'
    },
    {
      id: 'event-provider',
      name: 'Event Provider',
      description: 'Organize and manage events',
      icon: <EventIcon sx={{ fontSize: 40 }} />,
      color: '#9C27B0'
    },
    {
      id: 'tour-guide',
      name: 'Tour Guide',
      description: 'Provide guided tours and experiences',
      icon: <GuideIcon sx={{ fontSize: 40 }} />,
      color: '#F44336'
    }
  ];

  return (
    <Box>
      <Typography variant="h6" gutterBottom align="center" sx={{ mb: 3 }}>
        Select Your Role
      </Typography>
      {error && (
        <Typography color="error" variant="body2" align="center" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}
      <Grid container spacing={2}>
        {roles.map((role) => (
          <Grid item xs={12} sm={6} md={4} key={role.id}>
            <Card
              sx={{
                height: '100%',
                border: selectedRole === role.id ? `2px solid ${role.color}` : '1px solid #e0e0e0',
                borderRadius: 2,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardActionArea
                onClick={() => onRoleSelect(role.id)}
                sx={{ height: '100%', p: 2 }}
              >
                <CardContent sx={{ textAlign: 'center', p: 0 }}>
                  <Avatar
                    sx={{
                      bgcolor: role.color,
                      width: 60,
                      height: 60,
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    {role.icon}
                  </Avatar>
                  <Typography variant="h6" gutterBottom>
                    {role.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {role.description}
                  </Typography>
                  {selectedRole === role.id && (
                    <Chip
                      label="Selected"
                      color="primary"
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  )}
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default RoleSelector;
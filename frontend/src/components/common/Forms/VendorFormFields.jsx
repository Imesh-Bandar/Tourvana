import React from 'react';
import {
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Box,
  Typography,
  Divider
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const VendorFormFields = ({ role, formData, handleChange, errors = {} }) => {
  const renderTouristFields = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Full Name"
          name="fullName"
          value={formData.fullName || ''}
          onChange={handleChange}
          error={!!errors.fullName}
          helperText={errors.fullName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email || ''}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={formData.phone || ''}
          onChange={handleChange}
          error={!!errors.phone}
          helperText={errors.phone}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DatePicker
            label="Date of Birth"
            value={formData.dateOfBirth || null}
            onChange={(date) => handleChange({ target: { name: 'dateOfBirth', value: date } })}
            slotProps={{
              textField: {
                fullWidth: true,
                error: !!errors.dateOfBirth,
                helperText: errors.dateOfBirth
              }
            }}
          />
        </LocalizationProvider>
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Nationality"
          name="nationality"
          value={formData.nationality || ''}
          onChange={handleChange}
          error={!!errors.nationality}
          helperText={errors.nationality}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Emergency Contact"
          name="emergencyContact"
          value={formData.emergencyContact || ''}
          onChange={handleChange}
          error={!!errors.emergencyContact}
          helperText={errors.emergencyContact}
          variant="outlined"
        />
      </Grid>
    </Grid>
  );

  const renderFoodProviderFields = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Business Information
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Restaurant/Business Name"
          name="businessName"
          value={formData.businessName || ''}
          onChange={handleChange}
          error={!!errors.businessName}
          helperText={errors.businessName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Owner Full Name"
          name="fullName"
          value={formData.fullName || ''}
          onChange={handleChange}
          error={!!errors.fullName}
          helperText={errors.fullName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email || ''}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={formData.phone || ''}
          onChange={handleChange}
          error={!!errors.phone}
          helperText={errors.phone}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Business Address"
          name="businessAddress"
          multiline
          rows={3}
          value={formData.businessAddress || ''}
          onChange={handleChange}
          error={!!errors.businessAddress}
          helperText={errors.businessAddress}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.cuisineType}>
          <InputLabel>Cuisine Type</InputLabel>
          <Select
            name="cuisineType"
            value={formData.cuisineType || ''}
            onChange={handleChange}
            label="Cuisine Type"
          >
            <MenuItem value="local">Local</MenuItem>
            <MenuItem value="international">International</MenuItem>
            <MenuItem value="fast-food">Fast Food</MenuItem>
            <MenuItem value="fine-dining">Fine Dining</MenuItem>
            <MenuItem value="street-food">Street Food</MenuItem>
            <MenuItem value="vegetarian">Vegetarian</MenuItem>
            <MenuItem value="vegan">Vegan</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="License Number"
          name="licenseNumber"
          value={formData.licenseNumber || ''}
          onChange={handleChange}
          error={!!errors.licenseNumber}
          helperText={errors.licenseNumber}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              checked={formData.hasDelivery || false}
              onChange={handleChange}
              name="hasDelivery"
            />
          }
          label="Offers Delivery Service"
        />
      </Grid>
    </Grid>
  );

  const renderHotelManagerFields = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Hotel Information
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Hotel Name"
          name="hotelName"
          value={formData.hotelName || ''}
          onChange={handleChange}
          error={!!errors.hotelName}
          helperText={errors.hotelName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Manager Full Name"
          name="fullName"
          value={formData.fullName || ''}
          onChange={handleChange}
          error={!!errors.fullName}
          helperText={errors.fullName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email || ''}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={formData.phone || ''}
          onChange={handleChange}
          error={!!errors.phone}
          helperText={errors.phone}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Hotel Address"
          name="hotelAddress"
          multiline
          rows={3}
          value={formData.hotelAddress || ''}
          onChange={handleChange}
          error={!!errors.hotelAddress}
          helperText={errors.hotelAddress}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.hotelCategory}>
          <InputLabel>Hotel Category</InputLabel>
          <Select
            name="hotelCategory"
            value={formData.hotelCategory || ''}
            onChange={handleChange}
            label="Hotel Category"
          >
            <MenuItem value="budget">Budget</MenuItem>
            <MenuItem value="mid-range">Mid-Range</MenuItem>
            <MenuItem value="luxury">Luxury</MenuItem>
            <MenuItem value="boutique">Boutique</MenuItem>
            <MenuItem value="resort">Resort</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Number of Rooms"
          name="numberOfRooms"
          type="number"
          value={formData.numberOfRooms || ''}
          onChange={handleChange}
          error={!!errors.numberOfRooms}
          helperText={errors.numberOfRooms}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="License Number"
          name="licenseNumber"
          value={formData.licenseNumber || ''}
          onChange={handleChange}
          error={!!errors.licenseNumber}
          helperText={errors.licenseNumber}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Website"
          name="website"
          value={formData.website || ''}
          onChange={handleChange}
          error={!!errors.website}
          helperText={errors.website}
          variant="outlined"
        />
      </Grid>
    </Grid>
  );

  const renderEventProviderFields = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Event Business Information
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Event Company Name"
          name="companyName"
          value={formData.companyName || ''}
          onChange={handleChange}
          error={!!errors.companyName}
          helperText={errors.companyName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Contact Person Name"
          name="fullName"
          value={formData.fullName || ''}
          onChange={handleChange}
          error={!!errors.fullName}
          helperText={errors.fullName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email || ''}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={formData.phone || ''}
          onChange={handleChange}
          error={!!errors.phone}
          helperText={errors.phone}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Business Address"
          name="businessAddress"
          multiline
          rows={3}
          value={formData.businessAddress || ''}
          onChange={handleChange}
          error={!!errors.businessAddress}
          helperText={errors.businessAddress}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.eventTypes}>
          <InputLabel>Event Types</InputLabel>
          <Select
            name="eventTypes"
            multiple
            value={formData.eventTypes || []}
            onChange={handleChange}
            label="Event Types"
          >
            <MenuItem value="wedding">Wedding</MenuItem>
            <MenuItem value="corporate">Corporate</MenuItem>
            <MenuItem value="birthday">Birthday</MenuItem>
            <MenuItem value="conference">Conference</MenuItem>
            <MenuItem value="festival">Festival</MenuItem>
            <MenuItem value="exhibition">Exhibition</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Years of Experience"
          name="experience"
          type="number"
          value={formData.experience || ''}
          onChange={handleChange}
          error={!!errors.experience}
          helperText={errors.experience}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Services Offered"
          name="services"
          multiline
          rows={3}
          value={formData.services || ''}
          onChange={handleChange}
          error={!!errors.services}
          helperText={errors.services}
          variant="outlined"
        />
      </Grid>
    </Grid>
  );

  const renderTourGuideFields = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          Tour Guide Information
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Full Name"
          name="fullName"
          value={formData.fullName || ''}
          onChange={handleChange}
          error={!!errors.fullName}
          helperText={errors.fullName}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={formData.email || ''}
          onChange={handleChange}
          error={!!errors.email}
          helperText={errors.email}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone Number"
          name="phone"
          value={formData.phone || ''}
          onChange={handleChange}
          error={!!errors.phone}
          helperText={errors.phone}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="ID Number"
          name="idNumber"
          value={formData.idNumber || ''}
          onChange={handleChange}
          error={!!errors.idNumber}
          helperText={errors.idNumber}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Address"
          name="address"
          multiline
          rows={3}
          value={formData.address || ''}
          onChange={handleChange}
          error={!!errors.address}
          helperText={errors.address}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth error={!!errors.languages}>
          <InputLabel>Languages Spoken</InputLabel>
          <Select
            name="languages"
            multiple
            value={formData.languages || []}
            onChange={handleChange}
            label="Languages Spoken"
          >
            <MenuItem value="english">English</MenuItem>
            <MenuItem value="spanish">Spanish</MenuItem>
            <MenuItem value="french">French</MenuItem>
            <MenuItem value="german">German</MenuItem>
            <MenuItem value="italian">Italian</MenuItem>
            <MenuItem value="chinese">Chinese</MenuItem>
            <MenuItem value="japanese">Japanese</MenuItem>
            <MenuItem value="arabic">Arabic</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Years of Experience"
          name="experience"
          type="number"
          value={formData.experience || ''}
          onChange={handleChange}
          error={!!errors.experience}
          helperText={errors.experience}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Specializations"
          name="specializations"
          multiline
          rows={3}
          value={formData.specializations || ''}
          onChange={handleChange}
          error={!!errors.specializations}
          helperText={errors.specializations}
          variant="outlined"
        />
      </Grid>
      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox
              checked={formData.hasVehicle || false}
              onChange={handleChange}
              name="hasVehicle"
            />
          }
          label="Has Own Vehicle for Tours"
        />
      </Grid>
    </Grid>
  );

  const renderFields = () => {
    switch (role) {
      case 'tourist':
        return renderTouristFields();
      case 'food-provider':
        return renderFoodProviderFields();
      case 'hotel-manager':
        return renderHotelManagerFields();
      case 'event-provider':
        return renderEventProviderFields();
      case 'tour-guide':
        return renderTourGuideFields();
      default:
        return null;
    }
  };

  return (
    <Box>
      {renderFields()}
    </Box>
  );
};

export default VendorFormFields;
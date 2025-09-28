import React from 'react';
import {
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormHelperText,
  Checkbox,
  FormControlLabel,
  Button,
  InputAdornment,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { motion } from 'framer-motion';
import { VendorField } from '../config/vendorConfig';
import {
  Person,
  Email,
  Phone,
  Business,
  Restaurant,
  Hotel,
  Event,
  Map,
  CreditCard,
  LocationOn,
  Schedule,
  Language,
  Groups,
} from '@mui/icons-material';

interface CustomInputProps {
  field: VendorField;
  value: any;
  onChange: (value: any) => void;
  error?: string;
  touched?: boolean;
}

const getIcon = (fieldName: string) => {
  const iconMap: Record<string, React.ReactElement> = {
    fullName: <Person />,
    email: <Email />,
    phoneNumber: <Phone />,
    businessName: <Business />,
    hotelName: <Hotel />,
    companyName: <Business />,
    guideName: <Person />,
    restaurantName: <Restaurant />,
    eventTypes: <Event />,
    address: <LocationOn />,
    propertyAddress: <LocationOn />,
    businessAddress: <LocationOn />,
    passportNumber: <CreditCard />,
    operatingHours: <Schedule />,
    checkInTime: <Schedule />,
    checkOutTime: <Schedule />,
    languages: <Language />,
    groupSize: <Groups />,
    operatingRegions: <Map />,
  };
  return iconMap[fieldName] || null;
};

const CustomInput: React.FC<CustomInputProps> = ({
  field,
  value,
  onChange,
  error,
  touched,
}) => {
  const icon = getIcon(field.name);

  const inputVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const renderInput = () => {
    switch (field.type) {
      case 'select':
        return (
          <FormControl 
            fullWidth 
            error={touched && !!error}
            className="bg-white/10 rounded-lg backdrop-blur-sm"
          >
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              label={field.label}
              startAdornment={icon && <InputAdornment position="start">{icon}</InputAdornment>}
            >
              <MenuItem value="">
                <em>Select {field.label}</em>
              </MenuItem>
              {field.options?.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {touched && error && <FormHelperText>{error}</FormHelperText>}
            {field.helperText && !error && <FormHelperText>{field.helperText}</FormHelperText>}
          </FormControl>
        );

      case 'date':
        return (
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label={field.label}
              value={value || null}
              onChange={(newValue) => onChange(newValue)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: touched && !!error,
                  helperText: touched && error ? error : field.helperText,
                  className: "bg-white/10 rounded-lg backdrop-blur-sm",
                  InputProps: {
                    startAdornment: icon && <InputAdornment position="start">{icon}</InputAdornment>,
                  },
                },
              }}
            />
          </LocalizationProvider>
        );

      case 'textarea':
        return (
          <TextField
            fullWidth
            multiline
            rows={3}
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            error={touched && !!error}
            helperText={touched && error ? error : field.helperText}
            required={field.required}
            className="bg-white/10 rounded-lg backdrop-blur-sm"
            InputProps={{
              startAdornment: icon && <InputAdornment position="start">{icon}</InputAdornment>,
            }}
          />
        );

      case 'checkbox':
        return (
          <FormControlLabel
            control={
              <Checkbox
                checked={value || false}
                onChange={(e) => onChange(e.target.checked)}
                color="primary"
              />
            }
            label={field.label}
            className="bg-white/10 rounded-lg backdrop-blur-sm px-3 py-1"
          />
        );

      case 'file':
        return (
          <div className="space-y-2">
            <Button
              variant="outlined"
              component="label"
              fullWidth
              className="bg-white/10 backdrop-blur-sm hover:bg-white/20"
              startIcon={icon}
            >
              {value ? `Selected: ${value.name}` : `Upload ${field.label}`}
              <input
                type="file"
                hidden
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onChange(file);
                }}
              />
            </Button>
            {field.helperText && (
              <FormHelperText>{field.helperText}</FormHelperText>
            )}
            {touched && error && (
              <FormHelperText error>{error}</FormHelperText>
            )}
          </div>
        );

      default:
        return (
          <TextField
            fullWidth
            type={field.type}
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            error={touched && !!error}
            helperText={touched && error ? error : field.helperText}
            required={field.required}
            className="bg-white/10 rounded-lg backdrop-blur-sm"
            InputProps={{
              startAdornment: icon && <InputAdornment position="start">{icon}</InputAdornment>,
            }}
          />
        );
    }
  };

  return (
    <motion.div
      variants={inputVariants}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      {renderInput()}
    </motion.div>
  );
};

export default CustomInput;
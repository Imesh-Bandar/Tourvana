import React from 'react';
import { Button, CircularProgress } from '@mui/material';

const CustomButton = ({
  children,
  loading = false,
  variant = 'contained',
  color = 'primary',
  size = 'large',
  fullWidth = true,
  disabled = false,
  onClick,
  type = 'button',
  sx = {},
  ...props
}) => {
  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled || loading}
      onClick={onClick}
      type={type}
      sx={{
        py: 1.5,
        borderRadius: 2,
        textTransform: 'none',
        fontSize: '1rem',
        fontWeight: 600,
        boxShadow: variant === 'contained' ? 2 : 'none',
        '&:hover': {
          boxShadow: variant === 'contained' ? 4 : 'none',
        },
        ...sx
      }}
      {...props}
    >
      {loading ? (
        <CircularProgress size={24} color="inherit" />
      ) : (
        children
      )}
    </Button>
  );
};

export default CustomButton;
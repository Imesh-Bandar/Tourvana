import { useState, useCallback } from 'react';
import { validateForm } from '../utils/validation';

export const useFormValidation = (initialFormData = {}, role = '') => {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);

  const validate = useCallback(() => {
    const validation = validateForm(formData, role);
    setErrors(validation.errors);
    setIsValid(validation.isValid);
    return validation;
  }, [formData, role]);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => {
      const newData = { ...prev };
      
      if (type === 'checkbox') {
        newData[name] = checked;
      } else if (type === 'date') {
        newData[name] = value;
      } else {
        newData[name] = value;
      }
      
      return newData;
    });

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }, [errors]);

  const setFieldError = useCallback((field, error) => {
    setErrors(prev => ({
      ...prev,
      [field]: error
    }));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const resetForm = useCallback((newData = {}) => {
    setFormData(newData);
    setErrors({});
    setIsValid(false);
  }, []);

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    isValid,
    validate,
    handleChange,
    setFieldError,
    clearErrors,
    resetForm
  };
};
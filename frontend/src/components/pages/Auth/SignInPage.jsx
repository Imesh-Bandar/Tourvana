import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { TextField, Button, Box, Typography, CircularProgress } from '@mui/material';
import { useAuth } from '../../../context/AuthContext';

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string().required('Required'),
});

function SignInPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (values, { setErrors }) => {
    const res = await login(values.email, values.password);
    if (res.success) {
      navigate('/');
    } else {
      setErrors({ api: res.message });
    }
  };

  return (
    <Box maxWidth={400} mx="auto" mt={8} p={3}>
      <Typography variant="h4" mb={3} textAlign="center">
        Welcome Back to Tovana
      </Typography>
      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={LoginSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched }) => (
          <Form>
            <Field
              as={TextField}
              label="Email"
              name="email"
              fullWidth
              margin="normal"
              error={touched.email && !!errors.email}
              helperText={touched.email && errors.email}
            />
            <Field
              as={TextField}
              label="Password"
              name="password"
              type="password"
              fullWidth
              margin="normal"
              error={touched.password && !!errors.password}
              helperText={touched.password && errors.password}
            />
            {errors.api && (
              <Typography color="error" variant="body2">
                {errors.api}
              </Typography>
            )}
            <Box mt={2}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                type="submit"
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Log in'}
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
      <Typography variant="body2" mt={2} textAlign="center">
        Don&apos;t have an account? <a href="/signup">Sign up</a>
      </Typography>
    </Box>
  );
}

export default SignInPage;
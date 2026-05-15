import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, TextField, Typography, Alert, Stack, CircularProgress } from '@mui/material';
import { useLoginMutation, LoginInput, loginInputSchema } from '../../api/authApi';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [login, { isLoading, error }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      const response = await login(data).unwrap();
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('userRole', response.data.role);
      localStorage.setItem('userEmail', data.email);
      navigate('/');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const errorMessage =
    error && 'data' in error
      ? (error.data as Record<string, unknown>)?.error as string || 'Login failed'
      : error ? 'Unable to connect to the server' : null;

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 8 }}>
      <Typography variant="h3" gutterBottom sx={{ mb: 4 }}>
        Sign In
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            {...register('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            {...register('password')}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          {errorMessage && (
            <Alert severity="error">
              {errorMessage}
            </Alert>
          )}

          <Button type="submit" variant="contained" size="large" disabled={isLoading}>
            {isLoading ? <CircularProgress size={24} /> : 'Sign In'}
          </Button>

          <Typography align="center" sx={{ mt: 2 }}>
            Don't have an account?{' '}
            <Button color="primary" onClick={() => navigate('/auth/register')}>
              Sign up
            </Button>
          </Typography>
        </Stack>
      </form>
    </Box>
  );
};

export default Login;

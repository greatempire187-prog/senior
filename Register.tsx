import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  Stack,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import { useRegisterMutation, RegisterInput, registerInputSchema } from '../../api/authApi';
import { useNavigate } from 'react-router-dom';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [registerUser, { isLoading, error }] = useRegisterMutation();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerInputSchema),
    defaultValues: { role: 'student' },
  });

  const onSubmit = async (data: RegisterInput) => {
    try {
      await registerUser({
        email: data.email,
        password: data.password,
        role: data.role,
      }).unwrap();
      navigate('/auth/login');
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const errorMessage =
    error && 'data' in error
      ? (error.data as Record<string, unknown>)?.error as string || 'Registration failed'
      : error ? 'Unable to connect to the server' : null;

  return (
    <Box sx={{ maxWidth: 500, mx: 'auto', mt: 8 }}>
      <Typography variant="h3" gutterBottom sx={{ mb: 4 }}>
        Create Account
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            {...registerField('email')}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            {...registerField('password')}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            {...registerField('confirmPassword')}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
          />

          <TextField
            select
            fullWidth
            label="Role"
            defaultValue="student"
            {...registerField('role')}
            error={!!errors.role}
            helperText={errors.role?.message}
          >
            <MenuItem value="student">Student</MenuItem>
            <MenuItem value="teacher">Teacher</MenuItem>
            <MenuItem value="staff">Staff</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </TextField>

          {errorMessage && (
            <Alert severity="error">
              {errorMessage}
            </Alert>
          )}

          <Button type="submit" variant="contained" size="large" disabled={isLoading}>
            {isLoading ? <CircularProgress size={24} /> : 'Create Account'}
          </Button>

          <Typography align="center" sx={{ mt: 2 }}>
            Already have an account?{' '}
            <Button color="primary" onClick={() => navigate('/auth/login')}>
              Sign in
            </Button>
          </Typography>
        </Stack>
      </form>
    </Box>
  );
};

export default Register;

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, TextField, Typography, Alert } from '@mui/material';
import { useCreateStudentMutation, createStudentSchema, CreateStudentInput } from '../../api/studentsApi';
import { useNavigate } from 'react-router-dom';

const AddStudent: React.FC = () => {
  const navigate = useNavigate();
  const [createStudent, { isLoading, error }] = useCreateStudentMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateStudentInput>({
    resolver: zodResolver(createStudentSchema),
    defaultValues: { name: '', email: '', classId: '' },
  });

  const onSubmit = async (data: CreateStudentInput) => {
    try {
      await createStudent(data).unwrap();
      navigate('/app/students');
    } catch (err) {
      console.error('Add student failed:', err);
    }
  };

  const apiError = error && 'data' in error
    ? (error.data as Record<string, unknown>)?.error as string || 'Could not add student'
    : error ? 'Unable to connect to server' : null;

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', mt: 6 }}>
      <Typography variant="h4" gutterBottom>
        Add Student
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          fullWidth
          label="Name"
          margin="normal"
          {...register('name')}
          error={!!errors.name}
          helperText={errors.name?.message}
        />

        <TextField
          fullWidth
          label="Email"
          margin="normal"
          {...register('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
        />

        <TextField
          fullWidth
          label="Class ID"
          margin="normal"
          {...register('classId')}
          error={!!errors.classId}
          helperText={errors.classId?.message}
        />

        {apiError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {apiError}
          </Alert>
        )}

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button type="submit" variant="contained" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save Student'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/app/students')}>
            Cancel
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default AddStudent;

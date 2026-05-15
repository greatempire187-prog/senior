import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, TextField, Typography, Alert, Snackbar } from '@mui/material';
import { useCreateNoticeMutation, CreateNoticeInput, createNoticeSchema } from '../../api/noticesApi';
import { useNavigate } from 'react-router-dom';

const AddNotice: React.FC = () => {
  const navigate = useNavigate();
  const [createNotice, { isLoading, error }] = useCreateNoticeMutation();
  const [showSuccess, setShowSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateNoticeInput>({
    resolver: zodResolver(createNoticeSchema),
    defaultValues: { title: '', description: '' },
  });

  const onSubmit = async (data: CreateNoticeInput) => {
    try {
      await createNotice(data).unwrap();
      setShowSuccess(true);
      setTimeout(() => navigate('/app/notices'), 800);
    } catch (err) {
      console.error('Failed to create notice:', err);
    }
  };

  const apiError = error && 'data' in error
    ? (error.data as Record<string, unknown>)?.error as string || 'Failed to create notice'
    : error ? 'Unable to connect to the server' : null;

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Add Notice
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <TextField
          fullWidth
          label="Title"
          margin="normal"
          {...register('title')}
          error={!!errors.title}
          helperText={errors.title?.message}
        />
        <TextField
          fullWidth
          label="Description"
          margin="normal"
          multiline
          rows={4}
          {...register('description')}
          error={!!errors.description}
          helperText={errors.description?.message}
        />
        {apiError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {apiError}
          </Alert>
        )}
        <Box sx={{ mt: 2 }}>
          <Button type="submit" variant="contained" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Save'}
          </Button>
          <Button
            variant="outlined"
            sx={{ ml: 2 }}
            onClick={() => navigate('/app/notices')}
          >
            Cancel
          </Button>
        </Box>
      </form>

      <Snackbar
        open={showSuccess}
        autoHideDuration={2000}
        message="Notice created"
        onClose={() => setShowSuccess(false)}
      />
    </Box>
  );
};

export default AddNotice;
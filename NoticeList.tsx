import React from 'react';
import { Box, Button, Card, CardContent, CircularProgress, Stack, Typography } from '@mui/material';
import { useGetNoticesQuery } from '../../api/noticesApi';
import { Link as RouterLink } from 'react-router-dom';

const NoticeList: React.FC = () => {
  const { data, error, isLoading } = useGetNoticesQuery();

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', mt: 6 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Notices</Typography>
        <Button component={RouterLink} to="/app/notices/add" variant="contained">
          Add New Notice
        </Button>
      </Stack>

      {isLoading && <CircularProgress />}
      {error && (
        <Typography color="error" sx={{ mt: 2 }}>
          Unable to load notices. Check your API and try again.
        </Typography>
      )}

      <Stack spacing={2}>
        {data?.map((notice) => (
          <Card key={notice.id}>
            <CardContent>
              <Typography variant="h6">{notice.title}</Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                {notice.description}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.secondary' }}>
                Updated {new Date(notice.updatedAt).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
};

export default NoticeList;

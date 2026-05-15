import React, { useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  Stack,
  Chip,
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useGetStudentsQuery } from '../../api/studentsApi';
import { useGetNoticesQuery } from '../../api/noticesApi';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data: students, isLoading: studentsLoading } = useGetStudentsQuery();
  const { data: notices, isLoading: noticesLoading } = useGetNoticesQuery();
  const userRole = localStorage.getItem('userRole');
  const userEmail = localStorage.getItem('userEmail');

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      navigate('/auth/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    navigate('/auth/login');
  };

  return (
    <Box sx={{ pb: 4 }}>
      <Box
        sx={{
          backgroundColor: '#1976d2',
          color: 'white',
          py: 4,
          px: 3,
          mb: 4,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <div>
            <Typography variant="h3" gutterBottom>
              Dashboard
            </Typography>
            <Stack direction="row" gap={2} alignItems="center">
              <Chip label={`Role: ${userRole}`} color="primary" variant="outlined" />
              <Typography variant="body1">{userEmail}</Typography>
            </Stack>
          </div>
          <Button variant="contained" color="inherit" onClick={handleLogout}>
            Logout
          </Button>
        </Stack>
      </Box>

      <Box sx={{ px: 3 }}>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Students
                </Typography>
                <Typography variant="h4">
                  {studentsLoading ? '-' : students?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Active Notices
                </Typography>
                <Typography variant="h4">
                  {noticesLoading ? '-' : notices?.length || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Your Role
                </Typography>
                <Typography variant="h4" sx={{ textTransform: 'capitalize' }}>
                  {userRole}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  System Status
                </Typography>
                <Typography variant="h4" sx={{ color: 'green' }}>
                  Online
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Quick Actions */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/app/students')}
              >
                View Students
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/app/notices')}
              >
                View Notices
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate('/app/certificates')}
              >
                Manage Certificates
              </Button>
              {['admin', 'staff'].includes(userRole || '') && (
                <>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/app/students/add')}
                  >
                    Add Student
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/app/notices/add')}
                  >
                    Post Notice
                  </Button>
                </>
              )}
            </Stack>
          </CardContent>
        </Card>

        {/* Reports */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6">Reports</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Generate PDF summaries for individual student records.
            </Typography>
            <Button component={RouterLink} to="/app/students" variant="contained">
              Go to Reports
            </Button>
          </CardContent>
        </Card>

        {/* Recent Notices */}
        {notices && notices.length > 0 && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Notices
              </Typography>
              <Stack spacing={2} sx={{ mt: 2 }}>
                {notices.slice(0, 3).map((notice) => (
                  <Box
                    key={notice.id}
                    sx={{
                      borderLeft: '4px solid #1976d2',
                      pl: 2,
                      py: 1,
                    }}
                  >
                    <Typography variant="subtitle2">{notice.title}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      {notice.description.length > 100
                        ? notice.description.substring(0, 100) + '...'
                        : notice.description}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}
      </Box>
    </Box>
  );
};

export default Dashboard;

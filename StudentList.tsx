import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Delete as DeleteIcon, Visibility as ViewIcon, PictureAsPdf as PdfIcon } from '@mui/icons-material';
import { useGetStudentsQuery, useDeleteStudentMutation } from '../../api/studentsApi';
import { Link as RouterLink } from 'react-router-dom';

const GO_SERVICE_URL = import.meta.env.VITE_GO_SERVICE_URL || 'http://localhost:4001';

const StudentList: React.FC = () => {
  const { data: students, error, isLoading } = useGetStudentsQuery();
  const [deleteStudent] = useDeleteStudentMutation();
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  const handleDeleteClick = (id: string) => {
    setDeleteDialog({ open: true, id });
  };

  const handleDeleteConfirm = async () => {
    if (deleteDialog.id) {
      try {
        await deleteStudent(deleteDialog.id).unwrap();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
    setDeleteDialog({ open: false, id: null });
  };

  const downloadReport = (studentId: string) => {
    const token = localStorage.getItem('accessToken');
    window.open(`${GO_SERVICE_URL}/api/v1/students/${studentId}/report?token=${token}`, '_blank');
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', mt: 4, px: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Students</Typography>
        <Button component={RouterLink} to="/app/students/add" variant="contained">
          Add Student
        </Button>
      </Stack>

      {isLoading && <CircularProgress />}
      {error && (
        <Alert severity="error">
          Unable to load students. Please check your connection and try again.
        </Alert>
      )}

      {students && students.length > 0 ? (
        <TableContainer component={Card}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Class ID</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id} hover>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>{student.classId || '—'}</TableCell>
                  <TableCell>
                    {new Date(student.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View">
                      <IconButton
                        component={RouterLink}
                        to={`/app/students/${student.id}`}
                        size="small"
                      >
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Download PDF Report">
                      <IconButton size="small" onClick={() => downloadReport(student.id)}>
                        <PdfIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteClick(student.id)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        !isLoading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="textSecondary">No students found</Typography>
            <Button component={RouterLink} to="/app/students/add" sx={{ mt: 2 }}>
              Add the first student
            </Button>
          </Box>
        )
      )}

      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null })}
      >
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          Are you sure you want to delete this student? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StudentList;

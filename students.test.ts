import { Request, Response, NextFunction } from 'express';
import { StudentsService } from '../src/modules/students/students-service';
import { StudentsRepository } from '../src/modules/students/students-repository';

// mock the repository so we don't need a real database
jest.mock('../src/modules/students/students-repository');

const MockedRepo = StudentsRepository as jest.MockedClass<typeof StudentsRepository>;

// build a lightweight express app with auth middleware bypassed
import express from 'express';
import studentsRouter from '../src/routes/students';

// fake the auth middleware so tests aren't blocked by JWT
jest.mock('../src/middlewares/auth', () => ({
  requireAuth: (req: Request, _res: Response, next: NextFunction) => {
    req.auth = { userId: 'test-user-id', role: 'admin' };
    next();
  },
  allowRoles: () => (_req: Request, _res: Response, next: NextFunction) => next(),
}));

import request from 'supertest';

const app = express();
app.use(express.json());
app.use('/api/students', studentsRouter);

describe('Students API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/students', () => {
    it('should return list of students', async () => {
      const mockStudents = [
        { id: '1', name: 'John Doe', email: 'john@example.com', classId: 'class1', createdAt: new Date(), updatedAt: new Date() },
      ];
      MockedRepo.prototype.findAll.mockResolvedValue(mockStudents);

      const response = await request(app).get('/api/students');

      expect(response.status).toBe(200);
      expect(response.body.data).toBeDefined();
    });

    it('should respect pagination params', async () => {
      MockedRepo.prototype.findAll.mockResolvedValue([]);

      const response = await request(app).get('/api/students?limit=5&offset=10');

      expect(response.status).toBe(200);
      expect(MockedRepo.prototype.findAll).toHaveBeenCalledWith(5, 10);
    });
  });

  describe('GET /api/students/:id', () => {
    it('should return a student when found', async () => {
      const mockStudent = {
        id: '1', name: 'John Doe', email: 'john@example.com',
        classId: 'class1', createdAt: new Date(), updatedAt: new Date(),
      };
      MockedRepo.prototype.findById.mockResolvedValue(mockStudent);

      const response = await request(app).get('/api/students/1');

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('John Doe');
    });

    it('should return 404 if student not found', async () => {
      MockedRepo.prototype.findById.mockResolvedValue(null);

      const response = await request(app).get('/api/students/999');

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Student not found');
    });
  });

  describe('POST /api/students', () => {
    it('should create a student with valid data', async () => {
      const input = { name: 'Jane Doe', email: 'jane@example.com', classId: 'class1' };
      const created = { ...input, id: '2', createdAt: new Date(), updatedAt: new Date() };
      MockedRepo.prototype.findByEmail.mockResolvedValue(null);
      MockedRepo.prototype.create.mockResolvedValue(created);

      const response = await request(app).post('/api/students').send(input);

      expect(response.status).toBe(201);
      expect(response.body.data.email).toBe('jane@example.com');
    });

    it('should reject invalid input', async () => {
      const response = await request(app)
        .post('/api/students')
        .send({ name: '', email: 'not-an-email', classId: '' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('PUT /api/students/:id', () => {
    it('should update an existing student', async () => {
      const updated = {
        id: '1', name: 'Updated Name', email: 'john@example.com',
        classId: 'class1', createdAt: new Date(), updatedAt: new Date(),
      };
      MockedRepo.prototype.update.mockResolvedValue(updated);

      const response = await request(app)
        .put('/api/students/1')
        .send({ name: 'Updated Name' });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('Updated Name');
    });

    it('should return 404 when updating non-existent student', async () => {
      MockedRepo.prototype.update.mockResolvedValue(null);

      const response = await request(app)
        .put('/api/students/999')
        .send({ name: 'Test' });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/students/:id', () => {
    it('should delete and return 204', async () => {
      MockedRepo.prototype.delete.mockResolvedValue(true);

      const response = await request(app).delete('/api/students/1');

      expect(response.status).toBe(204);
    });

    it('should return 404 if student does not exist', async () => {
      MockedRepo.prototype.delete.mockResolvedValue(false);

      const response = await request(app).delete('/api/students/999');

      expect(response.status).toBe(404);
    });
  });
});
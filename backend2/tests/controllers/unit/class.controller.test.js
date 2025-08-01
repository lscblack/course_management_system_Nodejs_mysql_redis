import { jest } from '@jest/globals';

import {
  createClass,
  getAllClasses,
  getClassById,
  updateClass,
  deleteClass
} from '../../../controllers/class.controller.js';

// Mock the entire db module
jest.mock('../../../models/index.js', () => {
  const mockClass = {
    create: jest.fn(),
    findOne: jest.fn(),
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn()
  };
  
  const mockCohort = {
    create: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn()
  };
  
  return {
    Class: mockClass,
    Cohort: mockCohort,
    sequelize: {
      sync: jest.fn(),
      authenticate: jest.fn(),
      close: jest.fn()
    }
  };
});

import db from '../../../models/index.js';

describe('Class Controller', () => {
  let mockReq, mockRes;

  beforeEach(() => {
    jest.clearAllMocks();

    mockReq = {
      body: {},
      params: {},
      query: {},
      user: { id: 1, role: 'manager' }
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn()
    };
  });

  describe('createClass', () => {
    it('should create a new class successfully', async () => {
      mockReq.body = {
        name: 'Web Development',
        code: 'WD101',
        cohort_id: 1,
        trimester: 'Fall 2023',
        intake_period: 'September',
        mode: 'online'
      };

      db.Cohort.findByPk.mockResolvedValue({ id: 1 });
      db.Class.findOne.mockResolvedValue(null);
      db.Class.create.mockResolvedValue({
        id: 1,
        name: 'Web Development',
        code: 'WD101',
        cohort_id: 1,
        created_by: 1,
        toJSON: () => ({
          id: 1,
          name: 'Web Development',
          code: 'WD101',
          cohort_id: 1,
          created_by: 1
        })
      });

      await createClass(mockReq, mockRes);

      expect(db.Class.create).toHaveBeenCalledWith({
        name: 'Web Development',
        code: 'WD101',
        cohort_id: 1,
        trimester: 'Fall 2023',
        intake_period: 'September',
        mode: 'online',
        created_by: 1
      });

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
        id: 1,
        name: 'Web Development',
        code: 'WD101',
        cohort_id: 1,
        created_by: 1
      }));
    });

    it('should return 403 if user is not a manager', async () => {
      mockReq.user.role = 'student';
      mockReq.body = {
        name: 'Web Development',
        code: 'WD101',
        cohort_id: 1
      };

      await createClass(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: "Forbidden",
        message: "Only managers can create classes"
      });
    });
  });

  describe('getAllClasses', () => {
    it('should return paginated classes with filters', async () => {
      mockReq.query = {
        cohort_id: '1',
        page: '2',
        limit: '5'
      };

      const mockClasses = [
        { id: 1, name: 'Class 1', cohort_id: 1 },
        { id: 2, name: 'Class 2', cohort_id: 1 }
      ];

      db.Class.findAndCountAll.mockResolvedValue({
        count: 10,
        rows: mockClasses
      });

      await getAllClasses(mockReq, mockRes);

      expect(db.Class.findAndCountAll).toHaveBeenCalledWith({
        where: { cohort_id: '1' },
        limit: 5,
        offset: 5,
        include: expect.anything(),
        attributes: { exclude: ['created_by'] },
        order: [['created_at', 'DESC']]
      });

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        total: 10,
        page: 2,
        limit: 5,
        data: mockClasses
      });
    });
  });
});
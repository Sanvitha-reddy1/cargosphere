import express from 'express';
import {
  getTrucks,
  getTruckById,
  createTruck,
  updateTruck,
  deleteTruck
} from '../controllers/truckController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All truck routes require user authentication
router.use(protect);

router.route('/')
  .get(getTrucks)
  .post(authorize('manager'), createTruck);

router.route('/:id')
  .get(getTruckById)
  .put(authorize('manager'), updateTruck)
  .delete(authorize('manager'), deleteTruck);

export default router;

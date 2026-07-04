import express from 'express';
import {
  getShipments,
  getShipmentById,
  createShipment,
  updateShipment,
  deleteShipment,
  generateLoadingPlan
} from '../controllers/shipmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getShipments)
  .post(protect, authorize('manager'), createShipment);

router.route('/:id')
  .get(getShipmentById)
  .put(protect, authorize('manager'), updateShipment)
  .delete(protect, authorize('manager'), deleteShipment);

router.route('/:id/generate-plan')
  .post(protect, authorize('manager'), generateLoadingPlan);

export default router;

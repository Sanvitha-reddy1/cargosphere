import express from 'express';
import {
  getAssignedShipments,
  getSessionState,
  startSession,
  verifyScan,
  confirmPlacement,
  findBoxLocation,
  getHistoryLogs
} from '../controllers/loadingSessionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/assigned', protect, getAssignedShipments);
router.get('/history', protect, getHistoryLogs);
router.get('/find-box', protect, findBoxLocation);

router.route('/:shipmentId')
  .get(protect, getSessionState);

router.post('/:shipmentId/start', protect, startSession);
router.post('/:shipmentId/scan', protect, verifyScan);
router.post('/:shipmentId/place', protect, confirmPlacement);

export default router;

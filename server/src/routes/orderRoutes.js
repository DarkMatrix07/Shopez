import express from 'express';
import {
  cancelOrder,
  createOrder,
  getOrder,
  listAllOrders,
  listMyOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', createOrder);
router.get('/my', listMyOrders);
router.get('/admin/all', adminOnly, listAllOrders);
router.get('/:id', getOrder);
router.patch('/:id/cancel', cancelOrder);
router.patch('/:id/status', adminOnly, updateOrderStatus);

export default router;

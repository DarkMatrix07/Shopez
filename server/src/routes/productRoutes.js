import express from 'express';
import {
  createProduct,
  deleteProduct,
  getProduct,
  listAdminProducts,
  listProducts,
  updateProduct,
} from '../controllers/productController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', listProducts);
router.get('/admin', protect, adminOnly, listAdminProducts);
router.get('/:id', getProduct);
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;

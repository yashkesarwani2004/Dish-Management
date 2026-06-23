import express from 'express';
import { getDishes, toggleDishStatus, seedDishes } from '../controllers/dishController.js';

const router = express.Router();

// Get all dishes: GET /api/dishes
router.get('/dishes', getDishes);

// Toggle published status: PATCH /api/dishes/:id/toggle
router.patch('/dishes/:id/toggle', toggleDishStatus);

// Seed sample dishes data: POST /api/seed
router.post('/seed', seedDishes);

export default router;

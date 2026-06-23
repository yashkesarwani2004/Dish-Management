import Dish from '../models/Dish.js';
import { emitDishUpdate } from '../utils/socket.js';

// Predefined set of beautiful dishes for seeding
const sampleDishes = [
  {
    dishId: 'DISH-101',
    dishName: 'Artisanal Margherita Pizza',
    imageUrl: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80',
    isPublished: true,
  },
  {
    dishId: 'DISH-102',
    dishName: 'Traditional Tonkotsu Ramen',
    imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    isPublished: true,
  },
  {
    dishId: 'DISH-103',
    dishName: 'Premium Sushi Platter',
    imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80',
    isPublished: false,
  },
  {
    dishId: 'DISH-104',
    dishName: 'Decadent Chocolate Lava Cake',
    imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
    isPublished: false,
  },
  {
    dishId: 'DISH-105',
    dishName: 'Classic Double Cheeseburger',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    isPublished: true,
  },
  {
    dishId: 'DISH-106',
    dishName: 'Handcrafted Spinach Lasagna',
    imageUrl: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=800&q=80',
    isPublished: false,
  },
];

/**
 * Fetch all dishes, sorted by creation date (newest first).
 * GET /api/dishes
 */
export const getDishes = async (req, res) => {
  try {
    const dishes = await Dish.find({}).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: dishes.length,
      data: dishes,
    });
  } catch (error) {
    console.error(`Error in getDishes: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dishes. Please try again.',
      error: error.message,
    });
  }
};

/**
 * Toggle the published status of a specific dish.
 * PATCH /api/dishes/:id/toggle
 */
export const toggleDishStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // Search by dishId first, fallback to Mongoose _id if valid HexString
    let dish = await Dish.findOne({ dishId: id });
    
    if (!dish && id.match(/^[0-9a-fA-F]{24}$/)) {
      dish = await Dish.findById(id);
    }

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: `Dish with ID or Database Ref "${id}" not found.`,
      });
    }

    // Toggle the status
    dish.isPublished = !dish.isPublished;
    await dish.save();

    // Broadcast the status update in real-time
    emitDishUpdate(dish);

    return res.status(200).json({
      success: true,
      message: `Successfully updated status of "${dish.dishName}" to ${dish.isPublished ? 'Published' : 'Draft'}.`,
      data: dish,
    });
  } catch (error) {
    console.error(`Error in toggleDishStatus: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to update dish status.',
      error: error.message,
    });
  }
};

/**
 * Seed database with initial sample dishes.
 * POST /api/seed
 */
export const seedDishes = async (req, res) => {
  try {
    // Clear existing database collections first
    await Dish.deleteMany({});
    
    // Insert new dishes
    const createdDishes = await Dish.insertMany(sampleDishes);

    // Broadcast update via Socket.IO so anyone connected gets the newly seeded dishes list
    // Since we've reset the database, let's emit a refresh event or similar.
    // For convenience, we emit a general database update event or just report success.
    // Let's emit a 'dishesReset' signal or similar if wanted, but standard 'dishUpdated' works.
    // Let's just emit a broadcast so frontend knows to reload all.
    const io = req.app.get('socketio');
    if (io) {
      io.emit('dishesSeeded', createdDishes);
    }

    return res.status(201).json({
      success: true,
      message: 'Database seeded successfully with premium dishes.',
      count: createdDishes.length,
      data: createdDishes,
    });
  } catch (error) {
    console.error(`Error in seedDishes: ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Failed to seed sample database data.',
      error: error.message,
    });
  }
};

import { Server } from 'socket.io';

let io = null;

/**
 * Initializes the Socket.IO instance on top of the HTTP Server.
 * @param {object} server - HTTP Server instance
 * @param {string} clientUrl - Allowed client origin for CORS settings
 */
export const initSocket = (server, clientUrl) => {
  io = new Server(server, {
    cors: {
      origin: clientUrl || '*',
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`Real-time Client Connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`Real-time Client Disconnected: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Gets the active Socket.IO server instance.
 */
export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized yet.');
  }
  return io;
};

/**
 * Helper to emit a status change event to all connected clients.
 * @param {object} dish - The updated dish object
 */
export const emitDishUpdate = (dish) => {
  if (io) {
    io.emit('dishUpdated', dish);
    console.log(`Socket broadcast: dishUpdated emitted for dish ${dish.dishId} (${dish.isPublished ? 'Published' : 'Draft'})`);
  } else {
    console.warn('Socket.io not initialized, update not broadcasted.');
  }
};

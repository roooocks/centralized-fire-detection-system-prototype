const { Server } = require('socket.io');

let io;

function init(server) {
  io = new Server(server, {
    cors: {
      origin: '*',
    },
  });

  io.on('connection', (socket) => {
    console.log('[Socket] client connected:', socket.id);

    socket.on('disconnect', () => {
      console.log('[Socket] client disconnected:', socket.id);
    });
  });

  return io;
}

function getIo() {
  if (!io) {
    throw new Error('Socket.io is not initialized');
  }

  return io;
}

module.exports = {
  init,
  getIo,
};
const { app: appConfig } = require('./config/dotenv.config');
const http = require('http');
const app = require('./app');
const socket = require('./socket');
const initMqtt = require('./mqtt/client');

const server = http.createServer(app);
const io = socket.init(server);

initMqtt(io);

server.listen(appConfig.port, () => {
  console.log('server running.')
  // console.log(`http://localhost:{PORT}`);
});

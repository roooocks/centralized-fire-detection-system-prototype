const mqtt = require('mqtt');
const TOPICS = require('./topics');
const { handleMqttMessage } = require('./handler');

// const MQTT_BROKER_URL = 'mqtt://192.168.0.10:1883';
const MQTT_BROKER_URL = 'mqtt://127.0.0.1:1883';

function initMqtt(io) {
  // MQTT broker에 접속
  const client = mqtt.connect(MQTT_BROKER_URL, {
    clientId: `express-server-${Date.now()}`,
    clean: true,
    reconnectPeriod: 3000,
    connectTimeout: 5000,
  });

  client.on('connect', () => {
    console.log('[MQTT] Connected:', MQTT_BROKER_URL);

    const subscribeTopics = [
      TOPICS.WILDCARD.ALL_SENSOR_JOIN,
      TOPICS.WILDCARD.ALL_SENSOR_HEARTBEAT,
      TOPICS.WILDCARD.ALL_SENSOR_ALERT,
    ];

    client.subscribe(subscribeTopics, (error) => {
      if (error) {
        console.error('[MQTT] Subscribe error:', error);
        return;
      }

      console.log('[MQTT] Subscribed topics:', subscribeTopics);
    });
  });

  client.on('message', async (topic, message) => {
    await handleMqttMessage(io, topic, message);
  });

  client.on('error', (error) => {
    console.error('[MQTT] Error:', error.message);
  });

  client.on('reconnect', () => {
    console.log('[MQTT] Reconnecting...');
  });

  return client;
}

module.exports = initMqtt;

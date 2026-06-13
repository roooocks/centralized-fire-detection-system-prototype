const { emitFireAlert } = require('../socket/emitters/alert.emitter');
const sensorService = require('../service/sensor.service');

const MQTT_STATUS_MAP = {
  active: 'active',
  disconnect: 'disconnect',
  suspect: 'suspect',
  alert: 'alert',
};

function parseTopic(topic) {
  const parts = topic.split('/');

  if (
    parts.length === 5 &&
    parts[0] === 'gateway' &&
    parts[2] === 'sensor'
  ) {
    return {
      type: parts[4],
      gatewayId: parts[1],
      sensorId: parts[3],
    };
  }

  return {
    type: 'unknown',
  };
}

function parsePayload(message) {
  try {
    return JSON.parse(message.toString());
  } catch (error) {
    return null;
  }
}

function normalizeSensorPayload({ gatewayId, sensorId, payload }) {
  const status = MQTT_STATUS_MAP[payload.s];

  if (!status) {
    const error = new Error('invalid sensor status');
    error.status = 400;
    throw error;
  }

  const occurredAt = payload.ot ? new Date(payload.ot) : new Date();

  if (Number.isNaN(occurredAt.getTime())) {
    const error = new Error('invalid sensor occurredAt');
    error.status = 400;
    throw error;
  }

  const temperature = Number(payload.t);

  if (!Number.isFinite(temperature)) {
    const error = new Error('invalid sensor temperature');
    error.status = 400;
    throw error;
  }

  if (payload.gid && payload.gid !== gatewayId) {
    console.warn('[MQTT] payload gid differs from topic:', {
      topicGatewayId: gatewayId,
      payloadGatewayId: payload.gid,
    });
  }

  if (payload.sid && payload.sid !== sensorId) {
    console.warn('[MQTT] payload sid differs from topic:', {
      topicSensorId: sensorId,
      payloadSensorId: payload.sid,
    });
  }

  return {
    gatewayId,
    sensorId,
    flame: Boolean(payload.f),
    temperature,
    batteryPercent: Number(payload.bp),
    rssi: Number(payload.rssi),
    status,
    rawStatus: payload.s,
    occurredAt,
  };
}

async function handleSensorStatus({ gatewayId, sensorId, payload }) {
  try {
    const sensorData = normalizeSensorPayload({ gatewayId, sensorId, payload });

    await sensorService.upsertSensorMqttStatus(sensorData);
    console.log('[MQTT] Sensor status:', sensorData);
  } catch (error) {
    throw error;
  }
}

async function handleSensorAlert(io, { gatewayId, sensorId, payload }) {
  try {
    const sensorData = normalizeSensorPayload({ gatewayId, sensorId, payload });
    const alertData = await sensorService.recordSensorMqttAlert(sensorData);

    emitFireAlert(io, {
      gatewayId: alertData.gatewayId,
      sensorId: alertData.sensorId,
      flame: alertData.flame,
      temperature: alertData.temperature,
      status: alertData.status,
      heartbeatAt: alertData.event.detected_at,
      receivedAt: new Date().toISOString(),
    });

    console.log('[MQTT] Fire alert:', alertData);
  } catch (error) {
    throw error;
  }
}

async function handleMqttMessage(io, topic, message) {
  try {
    const topicInfo = parseTopic(topic);
    const payload = parsePayload(message);

    if (!payload) {
      console.error('[MQTT] Invalid JSON:', message.toString());
      return;
    }

    switch (topicInfo.type) {
      case 'alert':
        await handleSensorAlert(io, {
          gatewayId: topicInfo.gatewayId,
          sensorId: topicInfo.sensorId,
          payload,
        });
        break;
      case 'heartbeat':
      case 'join':
        await handleSensorStatus({
          gatewayId: topicInfo.gatewayId,
          sensorId: topicInfo.sensorId,
          payload,
        });
        break;
      default:
        console.warn('[MQTT] Unknown topic:', topic);
    }
  } catch (error) {
    console.error('[MQTT] Message handling error:', error.message);
  }
}

module.exports = {
  handleMqttMessage,
};

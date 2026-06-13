/**
 * MQTT Topic 정의 파일
 * - 모든 토픽을 중앙에서 관리
 * - 문자열 하드코딩 방지
 */

const TOPICS = {
  SENSOR: {
    JOIN: (gatewayId, sensorId) =>
      `gateway/${gatewayId}/sensor/${sensorId}/join`,

    HEARTBEAT: (gatewayId, sensorId) =>
      `gateway/${gatewayId}/sensor/${sensorId}/heartbeat`,

    ALERT: (gatewayId, sensorId) =>
      `gateway/${gatewayId}/sensor/${sensorId}/alert`,
  },
  WILDCARD: {
    ALL_SENSOR_JOIN: "gateway/+/sensor/+/join",
    ALL_SENSOR_HEARTBEAT: "gateway/+/sensor/+/heartbeat",
    ALL_SENSOR_ALERT: "gateway/+/sensor/+/alert",
  },
};

module.exports = TOPICS;

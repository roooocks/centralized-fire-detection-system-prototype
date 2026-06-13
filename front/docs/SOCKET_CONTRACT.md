# WebSocket Contract

현재 서버는 socket.io 기반입니다.

## Connection

클라이언트는 Socket.IO로 서버에 연결합니다.

Example:

import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

## Connection Lifecycle

서버는 아래 동작만 수행합니다.

- connection: 서버 내부 로그 기록
- disconnect: 서버 내부 로그 기록

프론트가 별도로 소비할 연결용 payload는 없습니다.

---

# Server Events

## fire:alert

화재 알림 이벤트입니다.

MQTT alert 메시지가 서버에 수신되고, 서버가 DB에 화재 이벤트를 기록한 뒤 Socket.IO로 발행합니다.

## Payload

{
  "gatewayId": "gateway-01",
  "sensorId": "sensor-001",
  "flame": true,
  "temperature": 68.4,
  "status": "alert",
  "heartbeatAt": "2026-05-11T12:30:00.000Z",
  "receivedAt": "2026-05-11T12:30:05.000Z"
}

## Frontend Usage

socket.on('fire:alert', (payload) => {
  console.log(payload);
});

## Payload Fields

Field: gatewayId
Type: string
Description: 게이트웨이 ID

Field: sensorId
Type: string
Description: 센서 ID

Field: flame
Type: boolean
Description: 불꽃 감지 여부

Field: temperature
Type: number
Description: 감지 온도

Field: status
Type: string
Description: 센서 상태. 예: suspect, alert

Field: heartbeatAt
Type: string
Description: 센서/MQTT 기준 이벤트 발생 시각

Field: receivedAt
Type: string
Description: 백엔드가 이벤트를 emit한 시각

## Notes

- 현재 유효한 서버 이벤트는 fire:alert입니다.
- socket/emitters/alert.emitter.js의 emitFireAlert(io, data)가 이벤트를 발행합니다.
- MQTT alert 토픽 처리 시 mqtt/handler.js에서 emitFireAlert를 호출합니다.
- 이전 테스트용 chat:send 구조는 제거되었습니다.

---

# Not Currently Active

현재 비활성 WebSocket 계약은 없습니다.

chat:send는 서버 코드에서 제거되었으므로 프론트에서 사용하지 않습니다.

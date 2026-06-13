# agents.md (Backend)

## Project Overview

* Backend: Express.js
* Database: PostgreSQL
* Architecture: Layered (controller → service → model)
* Realtime: MQTT, WebSocket 사용

---

### Encoding Rules

* All files MUST be UTF-8 (without BOM)
* Never change file encoding
* When reading files, assume UTF-8
* When writing files, preserve original encoding (UTF-8)
* If encoding is unclear, do not modify the file

---

## Entry Points

* app.js: Express 앱 및 REST API 정의
* server.js: 서버 실행 (HTTP + socket 초기화)

---

## Folder Responsibilities

### /controller

* HTTP 요청/응답 처리
* 비즈니스 로직 작성 금지

### /service

* 비즈니스 로직 담당
* DB 접근은 model을 통해서만 수행

### /model

* DB 접근 계층
* PostgreSQL 쿼리 작성

### /route

* endpoint 정의 및 controller 연결

### /mqtt

* MQTT 메시지 처리

### /socket

* WebSocket 이벤트 처리

### /utils

* 공통 유틸 함수

### /config

* 환경설정

---

## Coding Rules

* controller → service → model 구조 반드시 유지
* controller에서 DB 접근 금지
* service는 비즈니스 로직만 담당
* 모든 async 함수는 try-catch 사용
* async/await만 사용 (then 금지)

---

## Database Rules

### Schema

#### app_user

* id (PK, bigserial)
* user_id (unique, NOT NULL, varchar(30))
* password_hash (not null, text)
* created_at (not null, timestamptz, default current_timestamp)

### floor

* id (PK, serial)
* name (not null, varchar(50))
* order_index (not null, int)
* image (text)
* created_at (not null, timestamptz, default current_timestamp)

#### sensor

* id (PK, bigserial)
* sensor_id (unique, text)
* description (varchar(50))
* floor_id (FK -> floors(id), not null, smallint)
* gateway_id (not null, text)
* x, y (not null, smallint, default 0)
* updated_at (not null, timestamptz, default current_timestamp)
* created_at (not null, timestamptz, default current_timestamp)

#### sensor_status

* id (PK, bigserial)
* sensor_id (FK -> sensor(sensor_id) / on delete cascade, text)
* flame (not null, boolean, default false)
* temperature (not null, numberic(5,2), default 0.00)
  - check temperature >= -50.00 AND temperature <= 150.00
* status (not null, varchar(20), default 'normal')
  - check 'normal', 'suspect', 'alert', 'fault'
* last_heartbeat (not null, timestamptz, default current_timestamp)
* created_at (not null, timestamptz, default current_timestamp)

#### flame_event

* id (PK, bigserial)
* sensor_id (not null, text)
* description (not null, varchar(50))
* gateway_id (not null, text)
* floor (not null, smallint)
* flame (not null, boolean)
* temperature (not null, numberic(5,2))
* detected_at (not null, timestamptz)
* created_at (not null, timestamptz, default current_timestamp)

---

### Query Patterns

#### Sensor Status Write (UPSERT only)
```pg
INSERT INTO sensor_status (sensor_id, flame, temperature, status)
VALUES (...)
ON CONFLICT (sensor_id)
DO UPDATE SET
    flame = EXCLUDED.flame,
    temperature = EXCLUDED.temperature,
    status = EXCLUDED.status,
    last_heartbeat = CURRENT_TIMESTAMP;
```

규칙
* sensor_status는 반드시 UPSERT로만 갱신
* INSERT ONLY, UPDATE ONLY 사용 금지
* row는 항상 sensor당 1개 유지

#### Sensor Status Read (JOIN 필수)
```pg
SELECT s.sensor_id, s.floor, ss.temperature, ss.status
FROM sensor s
JOIN sensor_status ss ON s.sensor_id = ss.sensor_id;
```

규칙
* 상태 조회는 반드시 sensor와 JOIN
* sensor_status 단독 조회 지양 (메타 정보 없음)

#### Sensor 생성 이후 상태 생성 규칙

-- sensor 생성 시 sensor_status는 자동 생성되지 않음
-- 첫 데이터 수신 시 UPSERT로 생성됨

규칙
* 별도 초기 INSERT 하지 않음
* 상태는 “이벤트 기반 생성”

#### Flame Event Insert (Append Only)
```pg
INSERT INTO flame_event (
    sensor_id, description, gateway_id, floor,
    flame, temperature, detected_at
) VALUES (...);
```

규칙
* flame_event는 append-only
* UPDATE / DELETE 금지
* 로그는 절대 수정하지 않음
* floor 컬럼은 floors 테이블의 name이지 id가 아니다.

#### 최근 상태 + 이벤트 조회 패턴
```pg
SELECT s.sensor_id, ss.status, ss.temperature, fe.detected_at
FROM sensor s
JOIN sensor_status ss ON s.sensor_id = ss.sensor_id
LEFT JOIN flame_event fe ON fe.sensor_id = s.sensor_id
ORDER BY fe.detected_at DESC
LIMIT 1;
```

규칙
* 실시간 상태는 sensor_status
* 이력은 flame_event로 분리해서 조회

#### 규칙

* `sensor` ↔ `sensor_status`는 1:1 관계 (절대 1:N 아님)
* `sensor_status`는 항상 1 row per sensor 유지
* `flame_event`는 감지기의 화재 감지 시 기록을 저장하는 로그
* drop 절대 금지
* `sensor_status`의 updated_at 컬럼은 자동 갱신 트리거가 존재하니 업데이트 금지
* `sensor_status`는 UPSERT ONLY
* `flame_event`는 append-only 로그 테이블 (UPDATE/DELETE 금지)
* `sensor` 삭제 시 `sensor_status`는 cascade 삭제됨
* 상태는 `sensor_status`, 이력은 `flame_event`로 역할 분리

---

## Agent Instructions

* 기존 폴더 구조를 반드시 따를 것
* 새로운 폴더 생성 금지
* 비즈니스 로직은 service에 작성
* DB 로직은 model로 분리
* 재사용 가능한 함수 우선 사용

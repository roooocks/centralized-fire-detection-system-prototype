# API Contract

백엔드 현재 구현 기준 전체 엔드포인트 명세입니다.  
기준 시점: 2026-05-11

## Base URL

- REST API base: `/`
- Sensor API base: `/sensor`
- Floor API base: `/floor`
- Auth API base: `/auth`
- 현재 애플리케이션 레벨 `/api` prefix 는 없습니다.

## Common Error Response

모든 REST API는 에러 시 아래 형식으로 응답합니다.

```json
{
  "message": "error message"
}
```

## Common Status Codes

- `200 OK`
- `201 Created`
- `400 Bad Request`
- `401 Unauthorized`
- `404 Not Found`
- `500 Internal Server Error`

## Auth Header

인증이 필요한 API는 아래 헤더가 필요합니다.

```http
Authorization: Bearer <accessToken>
```

---

# GET /

## Description

서버 상태 확인용 엔드포인트입니다.

## Response

```json
{
  "status": "ok"
}
```

---

# POST /auth/login

## Description

로그인 후 access token을 발급합니다.

## Request Body

```json
{
  "id": "admin",
  "password": "1234"
}
```

## Response

```json
{
  "accessToken": "<JWT>",
  "user": {
    "id": 1,
    "userId": "admin"
  }
}
```

## Error Cases

- `400 Bad Request`: `id` 또는 `password` 누락
- `401 Unauthorized`: 아이디 또는 비밀번호 불일치

---

# GET /floor

## Description

전체 층 목록을 조회합니다.

## Response

```json
[
  {
    "id": 1,
    "name": "1층",
    "order_index": 1,
    "image": "/images/floor-1.png"
  }
]
```

---

# POST /floor

## Description

새 층을 생성합니다.

## Auth

필요

## Request Body

```json
{
  "name": "2층"
}
```

## Response

```json
{
  "id": 2,
  "name": "2층",
  "order_index": 2,
  "image": null
}
```

## Error Cases

- `400 Bad Request`: `name` 누락

---

# PATCH /floor/:id

## Description

층 이름을 수정합니다.

## Auth

필요

## Path Params

- `id`: number, 필수

## Query Params

- `name`: string, 필수

## Example

`PATCH /floor/2?name=지하1층`

## Response

```json
{
  "name": "지하1층"
}
```

## Error Cases

- `400 Bad Request`: 잘못된 `id`, `name` 누락
- `404 Not Found`: 층 없음

---

# PUT /floor/order

## Description

층 정렬 순서를 일괄 수정합니다.

## Auth

필요

## Request Body

```json
[
  {
    "id": 1,
    "order_index": 2
  },
  {
    "id": 2,
    "order_index": 1
  }
]
```

## Response

```json
{
  "message": "order updated"
}
```

## Error Cases

- `400 Bad Request`: 빈 배열, 잘못된 `id`, 잘못된 `order_index`
- `404 Not Found`: 일부 층이 존재하지 않음

---

# POST /floor/:id/image

## Description

층 이미지를 업로드하고, 저장된 이미지 경로를 수정합니다.

## Auth

필요

## Path Params

- `id`: number, 필수

## Request

Content-Type: `multipart/form-data`

| Field | Type | Required | Description |
|---|---|---:|---|
| `image` | file | yes | 업로드할 층 이미지 파일 |

## Example

```http
POST /floor/2/image
Content-Type: multipart/form-data

image: <file>
```

## Stored Path
업로드된 파일은 백엔드의 /uploads/floors 경로에 저장됩니다.

예시:
`/uploads/floors/floor-2.png`


## Response

```json
{
  "image": "/uploads/floors/floor-2.png"
}
```

## Error Cases

- `400 Bad Request` : `image` 누락
- `400 Bad Request` : 이미지 파일이 아님
- `404 Not Found` : 층 없음

---

# POST /sensor

## Description

감지기를 생성하거나, 동일한 `sensor_id`가 이미 존재하면 업데이트합니다.

## Auth

필요

## Request Body

```json
{
  "sensor_id": "sensor-001",
  "description": "창고 A",
  "floor": 2,
  "gateway_id": "gateway-01",
  "x": 120,
  "y": 340
}
```

## Response

```json
{
  "id": 1,
  "sensor_id": "sensor-001",
  "description": "창고 A",
  "floor_id": 2,
  "gateway_id": "gateway-01",
  "x": 120,
  "y": 340,
  "updated_at": "2026-05-11T12:30:00.000Z",
  "created_at": "2026-05-11T12:30:00.000Z"
}
```

## Error Cases

- `400 Bad Request`: `sensor_id`, `floor`, `gateway_id` 누락 또는 `x`, `y` 타입 오류

---

# GET /sensor/search

## Description

감지기 상태를 조건으로 검색합니다.

## Query Params

- `floor_id`: number, 선택
- `status`: string, 선택
- `desc`: string, 선택

## Allowed Status Values

- `active`
- `suspect`
- `alert`
- `disconnect`

## Response

```json
[
  {
    "sensor_id": "sensor-001",
    "description": "창고 A",
    "status": "alert",
    "temperature": "24.51",
    "last_heartbeat": "2026-05-11T12:30:00.000Z"
  }
]
```

## Notes

- `sensor` 와 `sensor_status` 가 JOIN 된 데이터만 반환합니다.
- 상태 데이터가 없는 감지기는 조회되지 않습니다.

---

# GET /sensor/detect

## Description

화재 감지 이벤트를 검색합니다.

## Query Params

- `floor_id`: string, 선택
- `detected_at`: string(date), 선택
- `desc`: string, 선택

## Rules

- 최소 1개 이상의 검색 조건이 필요합니다.

## Response

```json
[
  {
    "sensor_id": "sensor-001",
    "description": "창고 A",
    "floor_id": 2,
    "floor": "2층",
    "flame": true,
    "temperature": 68.4,
    "detected_at": "2026-05-11T12:30:00.000Z"
  }
]
```

## Error Cases

- `400 Bad Request`: 검색 조건 없음, 잘못된 `floor_id`

---

# GET /sensor/:floor_id

## Description

특정 층의 감지기 목록을 조회합니다.

## Path Params

- `floor_id`: number, 필수

## Response

```json
[
  {
    "id": 1,
    "sensor_id": "flame-001",
    "description": "창고 A",
    "floor_id": 2,
    "name": "2층",
    "x": 120,
    "y": 340,
    "status": "alert",
    "temperature": "52.6",
    "last_heartbeat": "2026-05-26T04:18:32.123Z"
  }
]
```

## Notes

- `name` 은 층 이름입니다.
- `status` 는 상태 데이터가 없으면 `null` 일 수 있습니다.

---

# PUT /sensor/:id

## Description

감지기 설명(description)을 수정합니다.

## Auth

필요

## Path Params

- `id`: number, 필수

## Query Params

- `name`: string, 필수

## Example

`PUT /sensor/1?name=창고%20B`

## Response

```json
{
  "name": "창고 B"
}
```

## Error Cases

- `400 Bad Request`: 잘못된 `id`, `name` 누락
- `404 Not Found`: 감지기 없음

---

# PATCH /sensor/:id/position

## Description

감지기 좌표를 수정합니다.

## Auth

필요

## Path Params

- `id`: number, 필수

## Query Params

- `x`: number, 필수
- `y`: number, 필수

## Example

`PATCH /sensor/1/position?x=150&y=380`

## Response

```json
{
  "id": 1,
  "x": 150,
  "y": 380
}
```

## Error Cases

- `400 Bad Request`: 잘못된 `id`, `x/y` 누락 또는 숫자 아님
- `404 Not Found`: 감지기 없음

---

# DELETE /sensor/:id

## Description

감지기를 삭제합니다.

## Auth

필요

## Path Params

- `id`: number, 필수

## Response

```json
{
  "message": "삭제되었습니다."
}
```

## Error Cases

- `400 Bad Request`: 잘못된 `id`
- `404 Not Found`: 감지기 없음

---

# Notes

- 현재 REST 응답은 주로 `snake_case` 입니다.
- 공통 에러 응답은 `{ "message": "..." }` 형식입니다.
- 현재 구현에는 `GET /sensor` 전체 목록 조회 API 가 없습니다.
- 현재 구현에는 `GET /sensor/:sensorId` 형태의 상세 조회 API 가 없습니다.
- `GET /sensor/:floor_id` 와 `PUT/DELETE /sensor/:id` 는 같은 경로 패턴이지만 HTTP method 로 구분됩니다.니다.
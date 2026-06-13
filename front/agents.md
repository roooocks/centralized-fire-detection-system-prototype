# AGENTS.md

## Project
This is a React + Vite frontend for an IoT fire detection monitoring system.

## Tech Stack
- React
- Vite
- TypeScript
- React Router
- Axios
- Zustand
- Tailwind CSS
- Lucide React

## Commands
- Install: `npm install`
- Dev server: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`

## Folder Rules
- `src/components`: 재사용 가능한 공통 컴포넌트를 관리한다.
- `src/css`: 전역 CSS, 공통 스타일, 페이지별 스타일 파일을 관리한다.
- `src/router`: 라우팅 관련 파일을 관리한다.
  - `src/router/Layout`: 공통 레이아웃 컴포넌트를 관리한다.
  - `src/router/Page`: 실제 라우트에 연결되는 페이지 컴포넌트를 관리한다.
- `src/context`: 전역 변수를 관리하며, *.tsx는 실제 전역 변수를 관리하고 *.ts는 *.tsx에 사용할 타입 설정
-`src/api`: 백엔드에서 호출할 API 목록으로 자세한 내용은 `API_CONTRACT.md`에서 확인 가능
  - `src/api/auth`: Auth API base로 `/auth`가 base
  - `src/api/floor`: Floor API base로 `/floor`가 base
  - `src/api/sensor`: Sensor API base로 `/sensor`가 base
  - `src/api/http`: 모든 API의 호출 시작점
  - `src/api/index.ts`: `src/api` 내부의 모든 파일 import 지점
-`src/types`: 파일 이름에 관한 여러 타입들 관리

## Coding Rules
- Use TypeScript.
- Do not use `any` unless unavoidable.
- Separate API logic from UI components.
- Components should be small and readable.
- Use English for variable and file names.
- Comments may be Korean if they explain domain logic.

## Domain Terms
- Sensor: fire detector device
- Fire Event: confirmed or suspected fire detection data
- Heartbeat: periodic sensor status message

## Do Not
- Do not hardcode API URLs inside components.
- Do not mix MQTT/LoRa/backend concepts into UI components.
- Do not create large components over 300 lines.
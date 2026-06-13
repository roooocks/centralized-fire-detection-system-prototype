# State Management

## Server State
Backend data such as sensors, events, and gateways should be fetched through API functions.

## Client State
UI-only state can use local component state.

Examples:
- selected sensor
- modal open/close
- map zoom level
- edit mode

## Global State
Use global state only for:
- logged-in user
- auth token
- selected building/floor
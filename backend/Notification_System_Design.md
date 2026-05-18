# Stage 1

## System Architecture

This microservice is designed as a small, single-purpose Express.js backend. It connects to an external Notification API, calculates notification priority based on business rules, and returns the top 10 notifications in JSON format.

Components:
- `server.js`: Starts the Express server and applies middleware.
- `routes/notificationRoutes.js`: Defines the API route for top notifications.
- `controllers/notificationController.js`: Handles request logic and response formatting.
- `services/notificationService.js`: Fetches data from the API and sorts notifications by priority.
- `middleware/logger.js`: Logs request metadata and response time.
- `utils/priorityCalculator.js`: Converts notification fields into a numeric priority score.

## Folder Structure

project-root/
│── server.js
│── routes/
│   └── notificationRoutes.js
│── controllers/
│   └── notificationController.js
│── services/
│   └── notificationService.js
│── middleware/
│   └── logger.js
│── utils/
│   └── priorityCalculator.js
│── Notification_System_Design.md
│── package.json
│── .gitignore

## Priority Calculation Logic

Notifications are scored using two dimensions:
1. Notification type:
   - `placement` = highest priority
   - `event` = medium priority
   - `result` = lower priority
   - unknown types get a safe default score
2. Read status:
   - unread notifications (`read = 0`) receive extra weight
   - read notifications receive lower weight

Example score formula:
- placement: 30 points
- event: 20 points
- result: 10 points
- unread bonus: +5 points

Sorted order is determined first by score and then by timestamp for equal scores.

## Why no database is used

Stage 1 is designed as a lightweight microservice that only retrieves data from an external API. A database is not needed because:
- the service does not persist notifications locally
- the requirement is to fetch live notifications from the external API
- using a database would add unnecessary complexity at this stage

## How top 10 notifications are maintained efficiently

For a real-time stream of incoming notifications, a Min Heap or Priority Queue is the best way to keep only the top 10 items while processing data continuously.

Process:
- compute a score for each notification as it arrives
- keep a min-heap of size at most 10
- if the heap is smaller than 10, push the notification
- if the heap is full and the new notification score is higher than the minimum, replace the root

This guarantees O(n log k) performance for n notifications and k=10.

In this project, the service loads data in memory from the API and sorts it. For larger or streaming systems, the heap approach would be the next step.

## Logging middleware explanation

The logger middleware records:
- timestamp
- HTTP method
- route
- response time in milliseconds

Example log:
```
[2026-05-18 10:30:22] GET /notifications/top - 120ms
```

This is implemented with `res.on('finish', ...)` so the duration measures the full request lifecycle.

## API endpoint explanation

Endpoint: `GET /notifications/top`

Behavior:
- fetch notifications from the configured external API
- validate the response format
- calculate a priority score for each notification
- sort notifications by score and timestamp
- return only the top 10 notifications

Response format:
```json
{
  "count": 10,
  "topNotifications": [
    { "id": 1, "type": "placement", "read": 0, ... },
    ...
  ]
}
```

## Future scalability

For future stages and production readiness:
- use a priority queue to maintain top notifications for streams
- add caching to reduce repeated API requests
- support pagination for larger result sets
- add request validation middleware
- separate configuration and secrets into environment files
- add tests for controllers, services, and utility functions

## Installation and running the service

1. Open a terminal in the `backend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set the notification API URL and authorization before starting the server.
   If the API requires an auth header, use either `NOTIFICATION_API_AUTH` or `NOTIFICATION_API_TOKEN`.

   Example with Authorization header:
   ```powershell
   $env:NOTIFICATION_API_URL = 'http://4.224.186.213/evaluation-service/notifications'
   $env:NOTIFICATION_API_AUTH = 'Bearer YOUR_TOKEN_HERE'
   npm start
   ```

   Example with bearer token only:
   ```powershell
   $env:NOTIFICATION_API_URL = 'http://4.224.186.213/evaluation-service/notifications'
   $env:NOTIFICATION_API_TOKEN = 'YOUR_TOKEN_HERE'
   npm start
   ```

4. Visit `http://localhost:3000/notifications/top` to retrieve the top 10 notifications.

> Note: The service requires a valid external Notification API endpoint and the correct authorization header if the route is protected.

## Local development fallback

For local testing without a token, set:
```powershell
$env:USE_LOCAL_NOTIFICATIONS = 'true'
```
This will use a local sample dataset in `data/sampleNotifications.json`.

This fallback is only for development and demonstration. For final submission, the service should use the actual protected API endpoint and real authorization token when available.

## Sample terminal output

When the server starts:
```
Server started on port 3000
```
When a request runs successfully:
```
[2026-05-18 10:30:22] GET /notifications/top - 120ms
```

## Sample API response

```json
{
  "count": 10,
  "topNotifications": [
    {
      "id": "abc123",
      "type": "placement",
      "read": 0,
      "title": "Placement drive open for final year students",
      "priorityScore": 35
    },
    {
      "id": "def456",
      "type": "event",
      "read": 0,
      "title": "Campus recruitment workshop",
      "priorityScore": 25
    }
  ]
}
```

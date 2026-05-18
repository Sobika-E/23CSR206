# Stage 2

## System Architecture

Stage 2 adds a React/Next frontend in the `frontend/` folder. The UI displays notifications, priority notifications, and filters by notification type. A Next.js API route proxies the notifications API so the frontend can run on `http://localhost:3000` without CORS issues.

## Folder Structure

frontend/
│── package.json
│── .gitignore
│── Notification_System_Design.md
│── data/
│   └── sampleNotifications.json
│── pages/
│   ├── _app.js
│   ├── api/
│   │   └── notifications.js
│   └── index.js

## Notification Fetching Logic

The frontend uses `/api/notifications` as a proxy endpoint. It accepts query parameters:
- `limit`
- `page`
- `notification_type`

The API proxy uses the external notification service when `NOTIFICATION_API_TOKEN` is set. When no token is available, it falls back to a local sample dataset.

## Priority Calculation Logic

The UI sorts notifications by:
- Placement > Event > Result
- Unread > Read
- Newer timestamp first

This is used to generate the `Priority Inbox` section.

## How to run the frontend

Open the terminal in `frontend/` and install dependencies:

```powershell
cd C:\Users\Adminn\Downloads\23CSR206\frontend
npm install
npm run dev
```

Then open:

`http://localhost:3000`

## Local development without token

If the protected external API token is unavailable, set:

```powershell
$env:USE_LOCAL_NOTIFICATIONS = 'true'
npm run dev
```

This uses `frontend/data/sampleNotifications.json`.

## Future improvements

- add a dedicated notification detail page
- support explicit unread/read marking
- add server-side rendering for performance
- integrate the Stage 1 backend as a shared API proxy

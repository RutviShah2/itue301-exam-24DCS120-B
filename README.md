# SwiftParcel – Courier Booking & Tracking System

ITUE301 Open-Book Practical Examination · Set A · React (Vite) + Express.js + MongoDB (Mongoose)

> Replace `24it000` / `A` in the repo name with your own roll number and batch: `itue301-exam-[roll-number]-[batch]`.

## 1. Run steps

**Prerequisites:** Node.js 18+, MongoDB (local or Atlas).

### MongoDB setup
- Local: start `mongod`, use `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`.
- Atlas: create a free cluster, add your IP to Network Access, create a DB user, paste the connection string into `MONGO_URI`.

### Backend
```bash
cd backend
cp .env.example .env        # fill MONGO_URI, JWT_SECRET, PORT
npm install
npm run seed                # 4 hubs (Rajkot is NOT operational) + agent/admin/customer accounts
npm start                   # same as: node server.js  ->  http://localhost:5000/api/v1
```
Seeded logins: `agent@swiftparcel.test / Agent@123` · `admin@swiftparcel.test / Admin@123` · `customer@swiftparcel.test / Customer@123`.
(The agent/admin roles are created directly in the DB; `/auth/register` always creates a `customer`.)

### Frontend
```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                 # http://localhost:5173
npm run build               # production build (used for the bundle-size evidence)
```

## 2. API summary (`/api/v1`)

| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public (JWT `{id, role}`, 1h) |
| GET | /hubs | Public (node-cache 60s, `X-Cache`) |
| PATCH | /hubs/:id | Agent/Admin (toggle `isOperational`, invalidates cache) |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner only (403 otherwise, 400 unless `booked`) |
| PATCH | /parcels/:id/status | Agent/Admin (forward-only) |
| GET | /parcels | Agent/Admin (used by the Agent Panel) |

Middleware (`backend/middleware/`): `requestLogger` (global), `authGuard`, `authorize(...roles)`, `validateParcel`, `errorHandler` (404 + global handler).
Middleware order in `app.js`: `requestLogger → cors → express.json() → routers → 404 → error handler`.

## 3. Richardson Maturity Model (Task 3)

**Level 2.** Resources have their own URIs (`/hubs`, `/parcels/:id`), and the API uses the correct HTTP verbs and meaningful status codes (200/201/400/401/403/404/409/500) instead of one RPC endpoint.
It is not Level 3 because responses carry no hypermedia (HATEOAS) links telling the client which actions are possible next.

## 4. Bundle-size evidence (Task 2)

Measured with `npm run build` (Vite 5): eager = `AgentPanel` imported statically; lazy = `React.lazy(() => import(...))`.

| Build | Main JS bundle | Separate chunk |
|---|---|---|
| Before lazy loading | 178.07 kB (gzip 57.88 kB) | none |
| After lazy loading | 177.30 kB (gzip 57.94 kB) | `AgentPanel-*.js` 1.95 kB |

The saving is small because the panel is tiny; the point is that agent-only code now downloads only when `/agent` is opened (verify in DevTools → Network → Slow 3G). **Re-run both builds on your machine and paste your own numbers/screenshots.**

## 5. Cache timing (Task 5b)

Record in Postman (or run `npm run measure:cache` in `/backend`). Make the first call a MISS by waiting 60s or calling `PATCH /hubs/:id` first.

| # | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| 1 | HIT | ___ |
| 2 | HIT | ___ |
| 3 | HIT | ___ |
| **Average MISS** | | ___ |
| **Average HIT** | | ___ |

Interpretation (edit with your numbers): a HIT is served from process memory with no MongoDB round-trip, so it is noticeably faster than a MISS, and the gap grows as the hub list or DB latency grows.

## 6. Event-driven notification evidence (Task 5c)

`POST /parcels` sends its `201` first, then emits `parcel-booked`. The listener (`listeners/notificationListener.js`) simulates a 2-second SMS. Expected console order:

```
[NOTIFY] start 2026-..T..Z tracking=SP...
[POST] [/api/v1/parcels] [201] [xx.x ms]      <- API already responded
[NOTIFY] done  2026-..T..Z SMS sent for SP... -> Mumbai (customer: ...)   <- ~2s later
```
(`[NOTIFY] start` may print just before or after the logger line; `[NOTIFY] done` always comes after.) Screenshot your own console.

## 7. Scaling analysis (Task 5d)

With 3 instances behind a load balancer, `node-cache` is per-process: each instance holds its own copy, so a hub toggle on instance A leaves stale data on B and C for up to 60s and hit rates drop. Replace it with a shared **Redis** cache so invalidation and reads are consistent. The in-process `EventEmitter` only notifies listeners in the same process: if that instance crashes, the event is lost, there is no retry, and the work is tied to one node. Replace it with a durable queue/broker (**RabbitMQ, SQS, Kafka or BullMQ on Redis**) with a worker service. Both changes move state out of the process, which is the core of stateless service design: any instance can serve any request, and instances can be added or killed freely.

## 8. Error mapping (Task 4)

`ValidationError → 400 { errors: [...] }`, duplicate key (11000) `→ 409`, `CastError → 400`, bad JSON `→ 400`, everything else `→ 500` with no stack trace. Example: registering the same email twice returns `409 {"success":false,"message":"Duplicate value: email already exists"}`.

## 9. Report screenshots checklist (`[RollNo]_SetA_Report.pdf`)

1. MyParcelsPage with cards, status badges and filter
2. Postman `POST /parcels` → 201
3. Postman 400 or 409 error
4. Build output with `AgentPanel` chunk + Network tab on Slow 3G
5. Postman headers `X-Cache: MISS` then `HIT`
6. Console: POST log before `[NOTIFY] done`
7. Compass/Atlas showing a saved Parcel document

## Folder structure
```
backend/   config/ controllers/ events/ listeners/ middleware/ models/ routes/ utils/ scripts/ app.js server.js seed.js
frontend/  src/{api,components,context,pages,utils} App.jsx main.jsx index.css
```

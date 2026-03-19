# 🔁 Webhook-Driven Task Processing Pipeline

A webhook-driven task processing service built with **TypeScript**, **Express**, **PostgreSQL**, **Prisma**, **Redis**, and **BullMQ**.

The system allows users to create pipelines that receive incoming webhooks, process the payload in the background, and deliver the processed result to one or more subscriber URLs.

---

## 📌 Overview

This project is a simplified event automation system inspired by tools like **Zapier**.

Each pipeline connects three parts:

1. A unique **webhook source URL**
2. A **processing action**
3. One or more **subscriber endpoints**

When a webhook is sent to a pipeline, the service does not process it synchronously. Instead, it stores the event, creates a job, pushes it into a queue, and lets a background worker process and deliver the result.

---

## 🛠️ Tech Stack

| Technology | Role |
|---|---|
| TypeScript | Language |
| Node.js + Express | API server |
| PostgreSQL + Prisma | Database & ORM |
| Redis + BullMQ | Job queue |
| Docker Compose | Infrastructure |

---

## ✨ Features

- CRUD API for managing pipelines
- Unique webhook endpoint per pipeline
- Background job queue with BullMQ
- Worker-based asynchronous processing
- Three configurable processing action types
- Delivery to one or more subscribers
- Retry logic for failed deliveries
- Job status and history API
- Delivery attempt tracking
- Fully Dockerized setup with `docker compose up`

---

## ⚙️ Processing Actions

### 1. `extract_fields`
Keeps only selected fields from the incoming payload.

```json
{
  "fields": ["name", "email"]
}
```

### 2. `transform_keys`
Transforms payload keys to `uppercase` or `lowercase`.

```json
{
  "mode": "uppercase"
}
```

### 3. `enrich_metadata`
Adds metadata such as a processing timestamp.

```json
{
  "includeOriginal": true
}
```

---

## 🏗️ Architecture

The project is organized into clear layers:

| Layer | Responsibility |
|---|---|
| `routes` | Endpoint definitions |
| `controllers` | Request handling |
| `services` | Business logic |
| `queue` | BullMQ setup & worker processing |
| `db` | Prisma client |
| `jobs` | Job-related APIs |
| `webhooks` | Webhook ingestion flow |

### High-Level Flow

```
User creates a pipeline
    ↓
System generates a unique webhookToken
    ↓
Incoming webhook hits /webhooks/:token
    ↓
Payload stored as WebhookEvent
    ↓
Job created with status: pending
    ↓
Job pushed to Redis queue
    ↓
Worker picks up the job
    ↓
Processing action applied
    ↓
Result delivered to subscribers
    ↓
Each delivery attempt stored in DB
```

---

## 🗄️ Database Design

### `Pipeline`
Stores pipeline metadata: name, webhook token, action type, action config, active state.

### `Subscriber`
Stores one or more target URLs connected to a pipeline.

### `WebhookEvent`
Stores the original incoming payload.

### `Job`
Tracks job execution with statuses: `pending` → `processing` → `completed`.

### `DeliveryAttempt`
Stores each subscriber delivery attempt including: attempt number, success/failure, response code, and error message.

---

## 🔁 Retry Strategy

If delivery fails:

| Attempt | Timing |
|---|---|
| Attempt 1 | Immediately |
| Attempt 2 | After a short delay |
| Attempt 3 | After another delay |

All failed and successful attempts are recorded in `delivery_attempts`, making the system easier to debug and more reliable during temporary endpoint failures.

---

## 📁 Project Structure

```
src/
├── app.ts
├── server.ts
├── db/
│   └── prisma.ts
├── routes/
│   └── pipelineRoutes.ts
├── controllers/
│   └── pipelineController.ts
├── services/
│   ├── pipelineService.ts
│   ├── processingService.ts
│   └── deliveryService.ts
├── queue/
│   ├── queue.ts
│   └── worker.ts
├── webhooks/
│   ├── webhookController.ts
│   └── webhookRoutes.ts
└── jobs/
    ├── jobController.ts
    ├── jobRoutes.ts
    └── jobService.ts

prisma/
├── schema.prisma
└── migrations/

Dockerfile
docker-compose.yml
README.md
```

---

## 🔐 Environment Variables

```env
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@db:5432/pipeline_db
REDIS_HOST=redis
REDIS_PORT=6379
```

> For local non-Docker usage, replace `db` with `localhost` in `DATABASE_URL`.

---

## 🚀 Running the Project

### Option 1: Docker Compose *(Recommended)*

Make sure Docker is installed and running, then:

```bash
docker compose up --build
```

This starts: **PostgreSQL**, **Redis**, **API server**, and **Worker**.

To stop:

```bash
docker compose down
```

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Start the API server
npm run dev

# Start the worker (separate terminal)
npx ts-node src/queue/worker.ts
```

---

## 📡 API Endpoints

### Pipelines

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/pipelines` | Create a pipeline |
| `GET` | `/pipelines` | Get all pipelines |
| `GET` | `/pipelines/:id` | Get pipeline by ID |
| `PUT` | `/pipelines/:id` | Update a pipeline |
| `DELETE` | `/pipelines/:id` | Delete a pipeline |

**Create Pipeline — Example Body:**

```json
{
  "name": "Test Pipeline",
  "actionType": "extract_fields",
  "actionConfig": {
    "fields": ["name", "email"]
  },
  "subscribers": [
    { "targetUrl": "https://webhook.site/your-url" },
    { "targetUrl": "https://invalid.example.test/webhook" }
  ]
}
```

### Webhooks

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/webhooks/:token` | Send data to a pipeline webhook |

**Example Body:**

```json
{
  "name": "Khaled Sadlah",
  "email": "sadlah@test.com",
  "extra": "final-test"
}
```

### Jobs

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/jobs` | Get all jobs |
| `GET` | `/jobs/:id` | Get a single job |
| `GET` | `/jobs/:id/deliveries` | Get delivery attempts for a job |

---

## 🧪 Example Workflow

**Step 1 — Create a pipeline:**
- `actionType` = `extract_fields`
- `subscribers` = valid webhook.site URL + invalid test URL

**Step 2 — Send a webhook:**
```http
POST /webhooks/:token
```

**Step 3 — API responds:**
```json
{
  "message": "Webhook received",
  "jobId": "..."
}
```

**Step 4 — Check job details:**
```http
GET /jobs/:id
```

**Expected result:**
- Job status → `completed`
- Result contains only the selected fields
- Valid subscriber receives processed payload
- Invalid subscriber shows **3 failed retry attempts**

---

## 💡 Design Decisions

**Why asynchronous processing?**
Webhook delivery may take time or fail. A queue keeps the endpoint fast and moves heavy work to the background.

**Why BullMQ and Redis?**
BullMQ provides a clean, reliable job queue abstraction. Redis is lightweight and well-suited for background processing.

**Why store delivery attempts separately?**
Provides visibility into retries, failures, and successes — making debugging straightforward.

**Why JSON `actionConfig`?**
Keeps processing actions flexible and makes adding new action types easy in the future.

**Why keep API and worker separate?**
Separating concerns improves maintainability and reflects how production systems are structured.

---

## 🔮 Future Improvements

- [ ] Authentication & webhook signature verification
- [ ] Rate limiting
- [ ] Exponential backoff
- [ ] Dead-letter queue
- [ ] Job timeout handling
- [ ] Health checks & structured logging
- [ ] Dashboard UI
- [ ] Metrics and monitoring
- [ ] Pipeline chaining
- [ ] Concurrency limits
- [ ] Pagination for job history

---

## 👤 Author

**Khaled Sadlah**

# API Testing Guide for Distributed Job Scheduler

## Quick Start

1. **Start the API server**:
   ```bash
   npm run api
   ```
   The API will be available at `http://localhost:3001`

2. **Or start both frontend and API**:
   ```bash
   npm run dev:full
   ```
   - Frontend: `http://localhost:5173`
   - API: `http://localhost:3001`

## Testing with ThunderClient in VS Code

### Setup ThunderClient
1. Install the ThunderClient extension in VS Code
2. Open ThunderClient from the sidebar
3. Create a new collection called "Job Scheduler API"

### Base URL
All requests should use: `http://localhost:3001`

## API Endpoints to Test

### 1. Health Check
**GET** `/api/health`
```json
Response:
{
  "status": "healthy",
  "timestamp": "2025-01-27T10:30:00.000Z",
  "scheduler": {
    "running": true,
    "totalJobs": 0,
    "availableWorkers": 4
  }
}
```

### 2. Create a Job
**POST** `/api/jobs`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Daily Backup Job",
  "schedule": "daily at 3 AM",
  "command": "backup-database",
  "priority": "High",
  "dependencies": [],
  "maxRetries": 3,
  "retryDelay": 5000
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "abc123def456",
    "name": "Daily Backup Job",
    "schedule": "daily at 3 AM",
    "command": "backup-database",
    "priority": "High",
    "dependencies": [],
    "retryPolicy": {
      "maxRetries": 3,
      "retryDelay": 5000
    },
    "status": "Pending",
    "currentRetries": 0,
    "createdAt": "2025-01-27T10:30:00.000Z",
    "updatedAt": "2025-01-27T10:30:00.000Z",
    "executionHistory": []
  },
  "message": "Job created successfully"
}
```

### 3. Get All Jobs
**GET** `/api/jobs`

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123def456",
      "name": "Daily Backup Job",
      "status": "Pending",
      // ... other job properties
    }
  ],
  "count": 1
}
```

### 4. Get Specific Job
**GET** `/api/jobs/{job-id}`

Replace `{job-id}` with the actual job ID from the create response.

### 5. Update a Job
**PUT** `/api/jobs/{job-id}`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Updated Daily Backup Job",
  "priority": "Medium",
  "maxRetries": 5
}
```

### 6. Delete a Job
**DELETE** `/api/jobs/{job-id}`

**Expected Response:**
```json
{
  "success": true,
  "message": "Job deleted successfully"
}
```

### 7. Get Jobs by Status
**GET** `/api/jobs/status/Pending`

Valid statuses: `Pending`, `Running`, `Completed`, `Failed`, `Retrying`

### 8. Start Scheduler
**POST** `/api/scheduler/start`

**Expected Response:**
```json
{
  "success": true,
  "message": "Scheduler started successfully"
}
```

### 9. Stop Scheduler
**POST** `/api/scheduler/stop`

### 10. Get Scheduler Status
**GET** `/api/scheduler/status`

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "running": true,
    "jobs": {
      "total": 1,
      "running": 0,
      "completed": 0,
      "failed": 0,
      "pending": 1,
      "retrying": 0
    },
    "workers": {
      "total": 4,
      "online": 4,
      "busy": 0,
      "offline": 0
    }
  }
}
```

### 11. Get All Workers
**GET** `/api/workers`

### 12. Get Specific Worker
**GET** `/api/workers/worker-1`

## Complete Testing Workflow

### Step 1: Test System Health
1. **GET** `/api/health` - Verify system is running

### Step 2: Create Test Jobs
1. **POST** `/api/jobs` - Create a high priority job:
```json
{
  "name": "Critical System Check",
  "schedule": "every 2 minutes",
  "command": "system-health-check",
  "priority": "High"
}
```

2. **POST** `/api/jobs` - Create a dependent job:
```json
{
  "name": "Send Report",
  "schedule": "every 5 minutes",
  "command": "send-report",
  "priority": "Medium",
  "dependencies": ["<first-job-id>"]
}
```

### Step 3: Test Job Management
1. **GET** `/api/jobs` - List all jobs
2. **GET** `/api/jobs/{id}` - Get job details
3. **PUT** `/api/jobs/{id}` - Update a job
4. **GET** `/api/jobs/status/Pending` - Filter by status

### Step 4: Test Scheduler Control
1. **POST** `/api/scheduler/start` - Start scheduler
2. **GET** `/api/scheduler/status` - Monitor status
3. Wait 2-3 minutes and check status again to see job executions
4. **POST** `/api/scheduler/stop` - Stop scheduler

### Step 5: Test Worker Management
1. **GET** `/api/workers` - List all workers
2. **GET** `/api/workers/worker-1` - Get specific worker

## Error Testing

### Test Invalid Requests
1. **POST** `/api/jobs` with missing required fields:
```json
{
  "name": "Incomplete Job"
  // Missing schedule and command
}
```

2. **GET** `/api/jobs/invalid-id` - Test 404 error

3. **GET** `/api/jobs/status/InvalidStatus` - Test invalid status

## Sample ThunderClient Collection

Create these requests in ThunderClient:

1. **Health Check** - GET `http://localhost:3001/api/health`
2. **Create Job** - POST `http://localhost:3001/api/jobs`
3. **List Jobs** - GET `http://localhost:3001/api/jobs`
4. **Get Job** - GET `http://localhost:3001/api/jobs/{{jobId}}`
5. **Update Job** - PUT `http://localhost:3001/api/jobs/{{jobId}}`
6. **Delete Job** - DELETE `http://localhost:3001/api/jobs/{{jobId}}`
7. **Start Scheduler** - POST `http://localhost:3001/api/scheduler/start`
8. **Scheduler Status** - GET `http://localhost:3001/api/scheduler/status`
9. **List Workers** - GET `http://localhost:3001/api/workers`

## Expected Behavior

1. **Job Creation**: Jobs should be created with unique IDs and default values
2. **Scheduling**: When scheduler is running, jobs should execute based on their schedule
3. **Dependencies**: Dependent jobs should wait for their dependencies to complete
4. **Retries**: Failed jobs should retry according to their retry policy
5. **Worker Assignment**: Jobs should be distributed across available workers
6. **Status Updates**: Job statuses should update in real-time during execution

## Troubleshooting

1. **Port 3001 in use**: Change the port in `src/server.ts`
2. **API not responding**: Make sure you ran `npm run api`
3. **CORS errors**: The API includes CORS middleware for cross-origin requests
4. **Job not executing**: Ensure the scheduler is started via `/api/scheduler/start`

This comprehensive API allows you to fully manage the distributed job scheduler system programmatically!
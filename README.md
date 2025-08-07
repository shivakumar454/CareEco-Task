 
# === Configuration ===
PROJECT_DIR="CareEco-Task"       
ZIP_NAME="CareEco-Task.zip"

# === Step 1: Create README.md ===
echo "📄 Creating README.md inside $PROJECT_DIR..."

cat > "$PROJECT_DIR/README.md" << 'EOF'
# Distributed Job Scheduler – Submission

A lightweight job scheduling system built with **React + TypeScript**, simulating a distributed environment with cron-based scheduling, job dependencies, and retry logic.

## ✅ Key Features

- Cron-like schedule: every X minutes, daily at X AM, weekly, etc.
- Job priority: High, Medium, Low
- Retry policy with customizable limits and delays
- Dependency graph with circular dependency detection
- Simulated worker nodes for job execution
- Real-time dashboard for monitoring jobs and workers
- In-memory storage (extensible to databases)

## 🚀 How to Run the Project

1. Install dependencies
   ```bash
   npm install

2.Start the development server
   npm run dev

3.Open your browser at:
   http://localhost:5173


🧪 Example Test Flow
Create a job with every 2 minutes schedule

Assign High priority and a retry policy (e.g., 3 retries, 5s delay)

Add dependencies by referencing other job IDs

Start the scheduler and monitor executions

📂 Structure Overview
JobScheduler.ts: Core logic for scheduling and execution

JobStorage.ts: In-memory job definitions and history

WorkerManager.ts: Simulated distributed workers

DependencyResolver.ts: Manages job dependencies

CronParser.ts: Interprets schedule expressions

📌 Notes
This is a simulation of a distributed scheduler.

Worker nodes are mocked; actual multi-node distribution can be added later.

You can extend the system to use real databases or microservices.
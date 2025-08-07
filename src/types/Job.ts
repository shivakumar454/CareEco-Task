export interface Job {
  id: string;
  name: string;
  schedule: string;  
  command: string; 
  priority: 'High' | 'Medium' | 'Low';
  dependencies: string[];  
  retryPolicy: {
    maxRetries: number;
    retryDelay: number;  
  };
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Retrying';
  lastRun?: Date;
  nextRun?: Date;
  currentRetries: number;
  createdAt: Date;
  updatedAt: Date;
  assignedWorker?: string;
  executionHistory: JobExecution[];
}

export interface JobExecution {
  id: string;
  jobId: string;
  startTime: Date;
  endTime?: Date;
  status: 'Running' | 'Completed' | 'Failed';
  error?: string;
  workerId: string;
  retryAttempt: number;
}

export interface WorkerMachine {
  id: string;
  name: string;
  status: 'Online' | 'Offline' | 'Busy';
  currentJob?: string;
  totalJobsExecuted: number;
  lastHeartbeat: Date;
}

export interface CreateJobRequest {
  name: string;
  schedule: string;
  command: string;
  priority: 'High' | 'Medium' | 'Low';
  dependencies?: string[];
  maxRetries?: number;
  retryDelay?: number;
}

export interface UpdateJobRequest extends Partial<CreateJobRequest> {
  id: string;
}
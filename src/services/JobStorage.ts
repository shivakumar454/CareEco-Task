import { Job, JobExecution, CreateJobRequest, UpdateJobRequest } from '../types/Job';

export class JobStorage {
  private jobs: Map<string, Job> = new Map();
  private executions: Map<string, JobExecution> = new Map();
  
  createJob(request: CreateJobRequest): Job {
    const id = this.generateId();
    const now = new Date();
    
    const job: Job = {
      id,
      name: request.name,
      schedule: request.schedule,
      command: request.command,
      priority: request.priority,
      dependencies: request.dependencies || [],
      retryPolicy: {
        maxRetries: request.maxRetries || 3,
        retryDelay: request.retryDelay || 5000
      },
      status: 'Pending',
      currentRetries: 0,
      createdAt: now,
      updatedAt: now,
      executionHistory: []
    };
    
    this.jobs.set(id, job);
    return job;
  }
  
  updateJob(request: UpdateJobRequest): Job | null {
    const job = this.jobs.get(request.id);
    if (!job) return null;
    
    const updatedJob: Job = {
      ...job,
      name: request.name ?? job.name,
      schedule: request.schedule ?? job.schedule,
      command: request.command ?? job.command,
      priority: request.priority ?? job.priority,
      dependencies: request.dependencies ?? job.dependencies,
      retryPolicy: {
        maxRetries: request.maxRetries ?? job.retryPolicy.maxRetries,
        retryDelay: request.retryDelay ?? job.retryPolicy.retryDelay
      },
      updatedAt: new Date()
    };
    
    this.jobs.set(request.id, updatedJob);
    return updatedJob;
  }
  
  deleteJob(id: string): boolean {
    return this.jobs.delete(id);
  }
  
  getJob(id: string): Job | null {
    return this.jobs.get(id) || null;
  }
  
  getAllJobs(): Job[] {
    return Array.from(this.jobs.values());
  }
  
  getJobsByStatus(status: Job['status']): Job[] {
    return this.getAllJobs().filter(job => job.status === status);
  }
  
  updateJobStatus(id: string, status: Job['status'], assignedWorker?: string): boolean {
    const job = this.jobs.get(id);
    if (!job) return false;
    
    job.status = status;
    job.updatedAt = new Date();
    if (assignedWorker) {
      job.assignedWorker = assignedWorker;
    }
    
    this.jobs.set(id, job);
    return true;
  }
  
  addExecution(execution: JobExecution): void {
    this.executions.set(execution.id, execution);
    
    const job = this.jobs.get(execution.jobId);
    if (job) {
      job.executionHistory.push(execution);
      if (job.executionHistory.length > 10) {
        job.executionHistory = job.executionHistory.slice(-10);
      }
    }
  }
  
  getExecution(id: string): JobExecution | null {
    return this.executions.get(id) || null;
  }
  
  updateExecution(id: string, updates: Partial<JobExecution>): boolean {
    const execution = this.executions.get(id);
    if (!execution) return false;
    
    Object.assign(execution, updates);
    this.executions.set(id, execution);
    return true;
  }
  
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}
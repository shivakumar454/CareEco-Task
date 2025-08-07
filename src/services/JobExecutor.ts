import { Job, JobExecution } from '../types/Job';
import { JobStorage } from './JobStorage';
import { WorkerManager } from './WorkerManager';

export class JobExecutor {
  constructor(
    private jobStorage: JobStorage,
    private workerManager: WorkerManager
  ) {}
  
  async executeJob(job: Job): Promise<JobExecution> {
    const worker = this.workerManager.assignJobToWorker(job.id);
    if (!worker) {
      throw new Error('No available workers');
    }
    
    const execution: JobExecution = {
      id: this.generateId(),
      jobId: job.id,
      startTime: new Date(),
      status: 'Running',
      workerId: worker.id,
      retryAttempt: job.currentRetries
    };
    
    this.jobStorage.addExecution(execution);
    this.jobStorage.updateJobStatus(job.id, 'Running', worker.id);
    
    try {
      const result = await this.simulateJobExecution(job, worker.id);
      
      execution.endTime = new Date();
      execution.status = 'Completed';
      
      this.jobStorage.updateExecution(execution.id, execution);
      this.jobStorage.updateJobStatus(job.id, 'Completed');
      
      const updatedJob = this.jobStorage.getJob(job.id);
      if (updatedJob) {
        updatedJob.lastRun = new Date();
        updatedJob.currentRetries = 0;  
      }
      
    } catch (error) {
      execution.endTime = new Date();
      execution.status = 'Failed';
      execution.error = error instanceof Error ? error.message : 'Unknown error';
      
      this.jobStorage.updateExecution(execution.id, execution);
      this.jobStorage.updateJobStatus(job.id, 'Failed');
      
      const updatedJob = this.jobStorage.getJob(job.id);
      if (updatedJob) {
        updatedJob.currentRetries += 1;
        if (updatedJob.currentRetries < updatedJob.retryPolicy.maxRetries) {
          updatedJob.status = 'Retrying';
          setTimeout(() => {
            this.executeJob(updatedJob).catch(console.error);
          }, updatedJob.retryPolicy.retryDelay);
        }
      }
    } finally {
      this.workerManager.releaseWorker(worker.id);
    }
    
    return execution;
  }
  
  private async simulateJobExecution(job: Job, workerId: string): Promise<void> {
    const executionTime = Math.random() * 3000 + 1000; // 1-4 seconds
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.1) {
          reject(new Error(`Job ${job.name} failed on worker ${workerId}`));
        } else {
          console.log(`Executing command: ${job.command} on worker ${workerId}`);
          resolve();
        }
      }, executionTime);
    });
  }
  
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}
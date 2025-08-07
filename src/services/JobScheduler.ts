import { Job } from '../types/Job';
import { JobStorage } from './JobStorage';
import { WorkerManager } from './WorkerManager';
import { JobExecutor } from './JobExecutor';
import { CronParser } from '../utils/CronParser';
import { DependencyResolver } from './DependencyResolver';

export class JobScheduler {
  private jobStorage: JobStorage;
  private workerManager: WorkerManager;
  private jobExecutor: JobExecutor;
  private schedulerInterval: NodeJS.Timeout | null = null;
  private isRunning = false;
  
  constructor() {
    this.jobStorage = new JobStorage();
    this.workerManager = new WorkerManager();
    this.jobExecutor = new JobExecutor(this.jobStorage, this.workerManager);
  }
  
  start(): void {
    if (this.isRunning) return;
    
    this.isRunning = true;
    console.log('Job Scheduler started');
    
    this.schedulerInterval = setInterval(() => {
      this.checkAndRunJobs();
    }, 30000);
    
    this.checkAndRunJobs();
  }
  
  stop(): void {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
    console.log('Job Scheduler stopped');
  }
  
  private async checkAndRunJobs(): Promise<void> {
    const allJobs = this.jobStorage.getAllJobs();
    const availableWorkers = this.workerManager.getAvailableWorkers();
    
    if (availableWorkers.length === 0) {
      console.log('No available workers');
      return;
    }
    
    const readyJobs = allJobs.filter(job => {
      if (job.status === 'Running' || job.status === 'Retrying') {
        return false;
      }
      
      if (!CronParser.shouldRun(job.schedule, job.lastRun)) {
        return false;
      }
      
      if (!DependencyResolver.canRunJob(job, allJobs)) {
        return false;
      }
      
      return true;
    });
    
    readyJobs.sort((a, b) => {
      const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    const jobsToRun = readyJobs.slice(0, availableWorkers.length);
    
    for (const job of jobsToRun) {
      try {
        await this.jobExecutor.executeJob(job);
      } catch (error) {
        console.error(`Failed to execute job ${job.id}:`, error);
      }
    }
  }
  
  getJobStorage(): JobStorage {
    return this.jobStorage;
  }
  
  getWorkerManager(): WorkerManager {
    return this.workerManager;
  }
  
  isSchedulerRunning(): boolean {
    return this.isRunning;
  }
}
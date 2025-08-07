import { WorkerMachine } from '../types/Job';

export class WorkerManager {
  private workers: Map<string, WorkerMachine> = new Map();
  
  constructor() {
    this.initializeWorkers();
  }
  
  private initializeWorkers(): void {
    const workerConfigs = [
      { id: 'worker-1', name: 'Worker Node 1' },
      { id: 'worker-2', name: 'Worker Node 2' },
      { id: 'worker-3', name: 'Worker Node 3' },
      { id: 'worker-4', name: 'Worker Node 4' },
    ];
    
    workerConfigs.forEach(config => {
      const worker: WorkerMachine = {
        id: config.id,
        name: config.name,
        status: 'Online',
        totalJobsExecuted: 0,
        lastHeartbeat: new Date()
      };
      this.workers.set(config.id, worker);
    });
  }
  
  getAllWorkers(): WorkerMachine[] {
    return Array.from(this.workers.values());
  }
  
  getAvailableWorkers(): WorkerMachine[] {
    return this.getAllWorkers().filter(worker => 
      worker.status === 'Online' && !worker.currentJob
    );
  }
  
  assignJobToWorker(jobId: string): WorkerMachine | null {
    const availableWorkers = this.getAvailableWorkers();
    if (availableWorkers.length === 0) return null;
    
    const selectedWorker = availableWorkers.reduce((prev, current) => 
      prev.totalJobsExecuted <= current.totalJobsExecuted ? prev : current
    );
    
    selectedWorker.status = 'Busy';
    selectedWorker.currentJob = jobId;
    selectedWorker.lastHeartbeat = new Date();
    
    this.workers.set(selectedWorker.id, selectedWorker);
    return selectedWorker;
  }
  
  releaseWorker(workerId: string): boolean {
    const worker = this.workers.get(workerId);
    if (!worker) return false;
    
    worker.status = 'Online';
    worker.currentJob = undefined;
    worker.totalJobsExecuted += 1;
    worker.lastHeartbeat = new Date();
    
    this.workers.set(workerId, worker);
    return true;
  }
  
  updateWorkerHeartbeat(workerId: string): boolean {
    const worker = this.workers.get(workerId);
    if (!worker) return false;
    
    worker.lastHeartbeat = new Date();
    this.workers.set(workerId, worker);
    return true;
  }
  
  getWorker(workerId: string): WorkerMachine | null {
    return this.workers.get(workerId) || null;
  }
}
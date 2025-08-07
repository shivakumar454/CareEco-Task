import { Job } from '../types/Job';

export class DependencyResolver {
  static canRunJob(job: Job, allJobs: Job[]): boolean {
    if (job.dependencies.length === 0) return true;
    
    const dependencyJobs = allJobs.filter(j => job.dependencies.includes(j.id));
    
    if (dependencyJobs.length !== job.dependencies.length) {
      console.warn(`Job ${job.id} has missing dependencies`);
      return false;
    }
    
    return dependencyJobs.every(depJob => depJob.status === 'Completed');
  }
  
  static detectCircularDependencies(jobs: Job[]): string[] {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const circularDeps: string[] = [];
    
    const dfs = (jobId: string): boolean => {
      if (recursionStack.has(jobId)) {
        circularDeps.push(jobId);
        return true;
      }
      
      if (visited.has(jobId)) {
        return false;
      }
      
      visited.add(jobId);
      recursionStack.add(jobId);
      
      const job = jobs.find(j => j.id === jobId);
      if (job) {
        for (const depId of job.dependencies) {
          if (dfs(depId)) {
            return true;
          }
        }
      }
      
      recursionStack.delete(jobId);
      return false;
    };
    
    for (const job of jobs) {
      if (!visited.has(job.id)) {
        dfs(job.id);
      }
    }
    
    return circularDeps;
  }
  
  static getExecutionOrder(jobs: Job[]): Job[] {
    const sorted: Job[] = [];
    const visited = new Set<string>();
    const temp = new Set<string>();
    
    const visit = (jobId: string): boolean => {
      if (temp.has(jobId)) {
        return false;  
      }
      
      if (visited.has(jobId)) {
        return true;
      }
      
      temp.add(jobId);
      
      const job = jobs.find(j => j.id === jobId);
      if (job) {
        for (const depId of job.dependencies) {
          if (!visit(depId)) {
            return false;
          }
        }
        
        visited.add(jobId);
        sorted.unshift(job);
      }
      
      temp.delete(jobId);
      return true;
    };
    
    for (const job of jobs) {
      if (!visited.has(job.id)) {
        visit(job.id);
      }
    }
    
    return sorted;
  }
}
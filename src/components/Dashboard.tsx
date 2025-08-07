import React from 'react';
import { Job, WorkerMachine } from '../types/Job';

interface DashboardProps {
  jobs: Job[];
  workers: WorkerMachine[];
  isSchedulerRunning: boolean;
  onToggleScheduler: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  jobs, 
  workers, 
  isSchedulerRunning, 
  onToggleScheduler 
}) => {
  const getJobStats = () => {
    const stats = {
      total: jobs.length,
      running: jobs.filter(j => j.status === 'Running').length,
      completed: jobs.filter(j => j.status === 'Completed').length,
      failed: jobs.filter(j => j.status === 'Failed').length,
      pending: jobs.filter(j => j.status === 'Pending').length,
      retrying: jobs.filter(j => j.status === 'Retrying').length
    };
    return stats;
  };
  
  const getWorkerStats = () => {
    const stats = {
      total: workers.length,
      online: workers.filter(w => w.status === 'Online').length,
      busy: workers.filter(w => w.status === 'Busy').length,
      offline: workers.filter(w => w.status === 'Offline').length,
      totalJobsExecuted: workers.reduce((sum, w) => sum + w.totalJobsExecuted, 0)
    };
    return stats;
  };
  
  const jobStats = getJobStats();
  const workerStats = getWorkerStats();
  
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Job Scheduler Dashboard</h1>
        <div className="scheduler-control">
          <span className={`scheduler-status ${isSchedulerRunning ? 'running' : 'stopped'}`}>
            {isSchedulerRunning ? 'Running' : 'Stopped'}
          </span>
          <button 
            className={`btn-toggle ${isSchedulerRunning ? 'btn-danger' : 'btn-primary'}`}
            onClick={onToggleScheduler}
          >
            {isSchedulerRunning ? 'Stop Scheduler' : 'Start Scheduler'}
          </button>
        </div>
      </div>
      
      <div className="stats-grid">
        <div className="stats-card">
          <h3>Jobs Overview</h3>
          <div className="stats-content">
            <div className="stat-item">
              <span className="stat-label">Total Jobs:</span>
              <span className="stat-value">{jobStats.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Running:</span>
              <span className="stat-value status-running">{jobStats.running}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Completed:</span>
              <span className="stat-value status-completed">{jobStats.completed}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Failed:</span>
              <span className="stat-value status-failed">{jobStats.failed}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pending:</span>
              <span className="stat-value status-pending">{jobStats.pending}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Retrying:</span>
              <span className="stat-value status-retrying">{jobStats.retrying}</span>
            </div>
          </div>
        </div>
        
        <div className="stats-card">
          <h3>Workers Overview</h3>
          <div className="stats-content">
            <div className="stat-item">
              <span className="stat-label">Total Workers:</span>
              <span className="stat-value">{workerStats.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Online:</span>
              <span className="stat-value worker-online">{workerStats.online}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Busy:</span>
              <span className="stat-value worker-busy">{workerStats.busy}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Offline:</span>
              <span className="stat-value worker-offline">{workerStats.offline}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Total Jobs Executed:</span>
              <span className="stat-value">{workerStats.totalJobsExecuted}</span>
            </div>
          </div>
        </div>
        
        <div className="stats-card">
          <h3>System Health</h3>
          <div className="stats-content">
            <div className="health-indicator">
              <div className="health-item">
                <span className="health-label">Scheduler:</span>
                <div className={`health-status ${isSchedulerRunning ? 'healthy' : 'unhealthy'}`}>
                  {isSchedulerRunning ? 'Healthy' : 'Stopped'}
                </div>
              </div>
              <div className="health-item">
                <span className="health-label">Available Workers:</span>
                <div className={`health-status ${workerStats.online > 0 ? 'healthy' : 'unhealthy'}`}>
                  {workerStats.online > 0 ? 'Available' : 'None'}
                </div>
              </div>
              <div className="health-item">
                <span className="health-label">Failed Jobs:</span>
                <div className={`health-status ${jobStats.failed === 0 ? 'healthy' : 'warning'}`}>
                  {jobStats.failed === 0 ? 'None' : `${jobStats.failed} Failed`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
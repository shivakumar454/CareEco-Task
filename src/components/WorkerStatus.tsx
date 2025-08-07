import React from 'react';
import { WorkerMachine } from '../types/Job';

interface WorkerStatusProps {
  workers: WorkerMachine[];
}

export const WorkerStatus: React.FC<WorkerStatusProps> = ({ workers }) => {
  const getStatusColor = (status: WorkerMachine['status']): string => {
    switch (status) {
      case 'Online': return 'worker-online';
      case 'Busy': return 'worker-busy';
      case 'Offline': return 'worker-offline';
      default: return '';
    }
  };
  
  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleString();
  };
  
  return (
    <div className="worker-status">
      <h2>Worker Machines</h2>
      
      <div className="worker-grid">
        {workers.map(worker => (
          <div key={worker.id} className="worker-card">
            <div className="worker-card-header">
              <h3>{worker.name}</h3>
              <span className={`status-badge ${getStatusColor(worker.status)}`}>
                {worker.status}
              </span>
            </div>
            
            <div className="worker-card-body">
              <div className="worker-info">
                <div className="worker-info-item">
                  <span className="label">ID:</span>
                  <span className="value">{worker.id}</span>
                </div>
                
                <div className="worker-info-item">
                  <span className="label">Current Job:</span>
                  <span className="value">{worker.currentJob || 'None'}</span>
                </div>
                
                <div className="worker-info-item">
                  <span className="label">Jobs Executed:</span>
                  <span className="value">{worker.totalJobsExecuted}</span>
                </div>
                
                <div className="worker-info-item">
                  <span className="label">Last Heartbeat:</span>
                  <span className="value">{formatDate(worker.lastHeartbeat)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
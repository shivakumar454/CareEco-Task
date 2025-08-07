import React from 'react';
import { Job } from '../types/Job';

interface JobDetailsProps {
  job: Job;
  onClose: () => void;
}

export const JobDetails: React.FC<JobDetailsProps> = ({ job, onClose }) => {
  const formatDate = (date?: Date): string => {
    if (!date) return 'Never';
    return new Date(date).toLocaleString();
  };
  
  const getStatusColor = (status: Job['status']): string => {
    switch (status) {
      case 'Completed': return 'status-completed';
      case 'Running': return 'status-running';
      case 'Failed': return 'status-failed';
      case 'Retrying': return 'status-retrying';
      default: return 'status-pending';
    }
  };
  
  return (
    <div className="modal-overlay">
      <div className="modal-content modal-large">
        <div className="modal-header">
          <h2>Job Details: {job.name}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="job-details">
          <div className="detail-section">
            <h3>Basic Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">ID:</span>
                <span className="value">{job.id}</span>
              </div>
              <div className="detail-item">
                <span className="label">Name:</span>
                <span className="value">{job.name}</span>
              </div>
              <div className="detail-item">
                <span className="label">Status:</span>
                <span className={`status-badge ${getStatusColor(job.status)}`}>
                  {job.status}
                </span>
              </div>
              <div className="detail-item">
                <span className="label">Priority:</span>
                <span className="value">{job.priority}</span>
              </div>
            </div>
          </div>
          
          <div className="detail-section">
            <h3>Schedule & Execution</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">Schedule:</span>
                <span className="value">{job.schedule}</span>
              </div>
              <div className="detail-item">
                <span className="label">Command:</span>
                <span className="value">{job.command}</span>
              </div>
              <div className="detail-item">
                <span className="label">Last Run:</span>
                <span className="value">{formatDate(job.lastRun)}</span>
              </div>
              <div className="detail-item">
                <span className="label">Next Run:</span>
                <span className="value">{formatDate(job.nextRun)}</span>
              </div>
              <div className="detail-item">
                <span className="label">Assigned Worker:</span>
                <span className="value">{job.assignedWorker || 'None'}</span>
              </div>
            </div>
          </div>
          
          <div className="detail-section">
            <h3>Dependencies & Retry Policy</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">Dependencies:</span>
                <div className="dependencies">
                  {job.dependencies.length === 0 ? (
                    <span className="value">None</span>
                  ) : (
                    job.dependencies.map(dep => (
                      <span key={dep} className="dependency-tag">{dep}</span>
                    ))
                  )}
                </div>
              </div>
              <div className="detail-item">
                <span className="label">Max Retries:</span>
                <span className="value">{job.retryPolicy.maxRetries}</span>
              </div>
              <div className="detail-item">
                <span className="label">Retry Delay:</span>
                <span className="value">{job.retryPolicy.retryDelay}ms</span>
              </div>
              <div className="detail-item">
                <span className="label">Current Retries:</span>
                <span className="value">{job.currentRetries}</span>
              </div>
            </div>
          </div>
          
          <div className="detail-section">
            <h3>Timestamps</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">Created At:</span>
                <span className="value">{formatDate(job.createdAt)}</span>
              </div>
              <div className="detail-item">
                <span className="label">Updated At:</span>
                <span className="value">{formatDate(job.updatedAt)}</span>
              </div>
            </div>
          </div>
          
          {job.executionHistory.length > 0 && (
            <div className="detail-section">
              <h3>Execution History</h3>
              <div className="execution-history">
                {job.executionHistory.slice(-5).map(execution => (
                  <div key={execution.id} className="execution-item">
                    <div className="execution-info">
                      <span className={`status-badge ${getStatusColor(execution.status as any)}`}>
                        {execution.status}
                      </span>
                      <span className="execution-time">
                        {formatDate(execution.startTime)}
                      </span>
                      <span className="execution-worker">
                        Worker: {execution.workerId}
                      </span>
                      <span className="execution-retry">
                        Attempt: {execution.retryAttempt + 1}
                      </span>
                    </div>
                    {execution.error && (
                      <div className="execution-error">
                        Error: {execution.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
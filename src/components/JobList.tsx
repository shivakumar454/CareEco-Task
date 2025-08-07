import React from 'react';
import { Job } from '../types/Job';

interface JobListProps {
  jobs: Job[];
  onDeleteJob: (id: string) => void;
  onViewJob: (job: Job) => void;
}

export const JobList: React.FC<JobListProps> = ({ jobs, onDeleteJob, onViewJob }) => {
  const getStatusColor = (status: Job['status']): string => {
    switch (status) {
      case 'Completed': return 'status-completed';
      case 'Running': return 'status-running';
      case 'Failed': return 'status-failed';
      case 'Retrying': return 'status-retrying';
      default: return 'status-pending';
    }
  };
  
  const getPriorityColor = (priority: Job['priority']): string => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };
  
  const formatDate = (date?: Date): string => {
    if (!date) return 'Never';
    return new Date(date).toLocaleString();
  };
  
  return (
    <div className="job-list">
      {jobs.length === 0 ? (
        <div className="empty-state">
          <p>No jobs found. Create your first job to get started.</p>
        </div>
      ) : (
        <div className="job-grid">
          {jobs.map(job => (
            <div key={job.id} className="job-card">
              <div className="job-card-header">
                <h3>{job.name}</h3>
                <span className={`status-badge ${getStatusColor(job.status)}`}>
                  {job.status}
                </span>
              </div>
              
              <div className="job-card-body">
                <div className="job-info">
                  <div className="job-info-item">
                    <span className="label">Schedule:</span>
                    <span className="value">{job.schedule}</span>
                  </div>
                  
                  <div className="job-info-item">
                    <span className="label">Command:</span>
                    <span className="value">{job.command}</span>
                  </div>
                  
                  <div className="job-info-item">
                    <span className="label">Priority:</span>
                    <span className={`priority-badge ${getPriorityColor(job.priority)}`}>
                      {job.priority}
                    </span>
                  </div>
                  
                  <div className="job-info-item">
                    <span className="label">Last Run:</span>
                    <span className="value">{formatDate(job.lastRun)}</span>
                  </div>
                  
                  {job.dependencies.length > 0 && (
                    <div className="job-info-item">
                      <span className="label">Dependencies:</span>
                      <div className="dependencies">
                        {job.dependencies.map(dep => (
                          <span key={dep} className="dependency-tag">{dep}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="job-info-item">
                    <span className="label">Retries:</span>
                    <span className="value">
                      {job.currentRetries}/{job.retryPolicy.maxRetries}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="job-card-footer">
                <button 
                  className="btn-secondary btn-small"
                  onClick={() => onViewJob(job)}
                >
                  View Details
                </button>
                <button 
                  className="btn-danger btn-small"
                  onClick={() => onDeleteJob(job.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
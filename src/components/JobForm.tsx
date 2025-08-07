import React, { useState } from 'react';
import { CreateJobRequest } from '../types/Job';

interface JobFormProps {
  onSubmit: (job: CreateJobRequest) => void;
  onCancel: () => void;
}

export const JobForm: React.FC<JobFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<CreateJobRequest>({
    name: '',
    schedule: '',
    command: '',
    priority: 'Medium',
    dependencies: [],
    maxRetries: 3,
    retryDelay: 5000
  });
  
  const [dependencyInput, setDependencyInput] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };
  
  const addDependency = () => {
    if (dependencyInput.trim() && !formData.dependencies?.includes(dependencyInput.trim())) {
      setFormData(prev => ({
        ...prev,
        dependencies: [...(prev.dependencies || []), dependencyInput.trim()]
      }));
      setDependencyInput('');
    }
  };
  
  const removeDependency = (dep: string) => {
    setFormData(prev => ({
      ...prev,
      dependencies: prev.dependencies?.filter(d => d !== dep) || []
    }));
  };
  
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Create New Job</h2>
          <button className="close-button" onClick={onCancel}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-group">
            <label htmlFor="name">Job Name *</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="schedule">Schedule *</label>
            <input
              type="text"
              id="schedule"
              value={formData.schedule}
              onChange={(e) => setFormData(prev => ({ ...prev, schedule: e.target.value }))}
              placeholder="e.g., 'every 5 minutes', 'daily at 3 AM'"
              required
            />
            <small>Examples: "every 5 minutes", "every hour", "daily at 3 AM", "weekly"</small>
          </div>
          
          <div className="form-group">
            <label htmlFor="command">Command *</label>
            <input
              type="text"
              id="command"
              value={formData.command}
              onChange={(e) => setFormData(prev => ({ ...prev, command: e.target.value }))}
              placeholder="e.g., 'backup-database', 'send-emails'"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Dependencies</label>
            <div className="dependency-input">
              <input
                type="text"
                value={dependencyInput}
                onChange={(e) => setDependencyInput(e.target.value)}
                placeholder="Job ID"
              />
              <button type="button" onClick={addDependency}>Add</button>
            </div>
            <div className="dependency-list">
              {formData.dependencies?.map(dep => (
                <span key={dep} className="dependency-tag">
                  {dep}
                  <button type="button" onClick={() => removeDependency(dep)}>×</button>
                </span>
              ))}
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="maxRetries">Max Retries</label>
              <input
                type="number"
                id="maxRetries"
                min="0"
                max="10"
                value={formData.maxRetries}
                onChange={(e) => setFormData(prev => ({ ...prev, maxRetries: parseInt(e.target.value) }))}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="retryDelay">Retry Delay (ms)</label>
              <input
                type="number"
                id="retryDelay"
                min="1000"
                step="1000"
                value={formData.retryDelay}
                onChange={(e) => setFormData(prev => ({ ...prev, retryDelay: parseInt(e.target.value) }))}
              />
            </div>
          </div>
          
          <div className="form-actions">
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Job
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
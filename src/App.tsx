import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { JobList } from './components/JobList';
import { JobForm } from './components/JobForm';
import { JobDetails } from './components/JobDetails';
import { WorkerStatus } from './components/WorkerStatus';
import { JobScheduler } from './services/JobScheduler';
import { Job, CreateJobRequest } from './types/Job';
import './styles/main.css';

function App() {
  const [scheduler] = useState(() => new JobScheduler());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'jobs' | 'workers'>('dashboard');
  const [showJobForm, setShowJobForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [workers, setWorkers] = useState(scheduler.getWorkerManager().getAllWorkers());
  const [isSchedulerRunning, setIsSchedulerRunning] = useState(false);
  
  useEffect(() => {
    const refreshData = () => {
      setJobs(scheduler.getJobStorage().getAllJobs());
      setWorkers(scheduler.getWorkerManager().getAllWorkers());
      setIsSchedulerRunning(scheduler.isSchedulerRunning());
    };
    
    refreshData();
    
    const interval = setInterval(refreshData, 2000);
    
    return () => clearInterval(interval);
  }, [scheduler]);
  
  const handleCreateJob = (jobRequest: CreateJobRequest) => {
    try {
      const newJob = scheduler.getJobStorage().createJob(jobRequest);
      setJobs(prev => [...prev, newJob]);
      setShowJobForm(false);
      
      console.log('Job created successfully:', newJob.name);
    } catch (error) {
      console.error('Failed to create job:', error);
      alert('Failed to create job. Please try again.');
    }
  };
  
  const handleDeleteJob = (jobId: string) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      const success = scheduler.getJobStorage().deleteJob(jobId);
      if (success) {
        setJobs(prev => prev.filter(job => job.id !== jobId));
        console.log('Job deleted successfully');
      } else {
        alert('Failed to delete job. Please try again.');
      }
    }
  };
  
  const handleViewJob = (job: Job) => {
    setSelectedJob(job);
  };
  
  const handleToggleScheduler = () => {
    if (isSchedulerRunning) {
      scheduler.stop();
    } else {
      scheduler.start();
    }
    setIsSchedulerRunning(scheduler.isSchedulerRunning());
  };
  
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            Distributed Job Scheduler
          </div>
          <div className="header-actions">
            <button 
              className="btn-primary"
              onClick={() => setShowJobForm(true)}
            >
              Create Job
            </button>
          </div>
        </div>
      </header>
      
      <main className="main-content">
        <nav className="nav-tabs">
          <button 
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`nav-tab ${activeTab === 'jobs' ? 'active' : ''}`}
            onClick={() => setActiveTab('jobs')}
          >
            Jobs ({jobs.length})
          </button>
          <button 
            className={`nav-tab ${activeTab === 'workers' ? 'active' : ''}`}
            onClick={() => setActiveTab('workers')}
          >
            Workers ({workers.length})
          </button>
        </nav>
        
        {activeTab === 'dashboard' && (
          <Dashboard
            jobs={jobs}
            workers={workers}
            isSchedulerRunning={isSchedulerRunning}
            onToggleScheduler={handleToggleScheduler}
          />
        )}
        
        {activeTab === 'jobs' && (
          <JobList
            jobs={jobs}
            onDeleteJob={handleDeleteJob}
            onViewJob={handleViewJob}
          />
        )}
        
        {activeTab === 'workers' && (
          <WorkerStatus workers={workers} />
        )}
      </main>
      
      {showJobForm && (
        <JobForm
          onSubmit={handleCreateJob}
          onCancel={() => setShowJobForm(false)}
        />
      )}
      
      {selectedJob && (
        <JobDetails
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
}

export default App;
import express from 'express';
import cors from 'cors';
import { JobScheduler } from '../services/JobScheduler';
import { CreateJobRequest, UpdateJobRequest } from '../types/Job';

export class JobAPI {
  private app: express.Application;
  private scheduler: JobScheduler;
  private server: any;

  constructor(scheduler: JobScheduler) {
    this.app = express();
    this.scheduler = scheduler;
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());
    
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  private setupRoutes(): void {
    this.app.get('/api/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        scheduler: {
          running: this.scheduler.isSchedulerRunning(),
          totalJobs: this.scheduler.getJobStorage().getAllJobs().length,
          availableWorkers: this.scheduler.getWorkerManager().getAvailableWorkers().length
        }
      });
    });

    
    this.app.get('/api/jobs', (req, res) => {
      try {
        const jobs = this.scheduler.getJobStorage().getAllJobs();
        res.json({
          success: true,
          data: jobs,
          count: jobs.length
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve jobs',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.get('/api/jobs/:id', (req, res) => {
      try {
        const job = this.scheduler.getJobStorage().getJob(req.params.id);
        if (!job) {
          return res.status(404).json({
            success: false,
            error: 'Job not found',
            message: `Job with ID ${req.params.id} does not exist`
          });
        }
        res.json({
          success: true,
          data: job
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve job',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.post('/api/jobs', (req, res) => {
      try {
        const jobRequest: CreateJobRequest = req.body;
        
        if (!jobRequest.name || !jobRequest.schedule || !jobRequest.command) {
          return res.status(400).json({
            success: false,
            error: 'Missing required fields',
            message: 'name, schedule, and command are required'
          });
        }

        const newJob = this.scheduler.getJobStorage().createJob(jobRequest);
        res.status(201).json({
          success: true,
          data: newJob,
          message: 'Job created successfully'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to create job',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.put('/api/jobs/:id', (req, res) => {
      try {
        const updateRequest: UpdateJobRequest = {
          id: req.params.id,
          ...req.body
        };

        const updatedJob = this.scheduler.getJobStorage().updateJob(updateRequest);
        if (!updatedJob) {
          return res.status(404).json({
            success: false,
            error: 'Job not found',
            message: `Job with ID ${req.params.id} does not exist`
          });
        }

        res.json({
          success: true,
          data: updatedJob,
          message: 'Job updated successfully'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to update job',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.delete('/api/jobs/:id', (req, res) => {
      try {
        const success = this.scheduler.getJobStorage().deleteJob(req.params.id);
        if (!success) {
          return res.status(404).json({
            success: false,
            error: 'Job not found',
            message: `Job with ID ${req.params.id} does not exist`
          });
        }

        res.json({
          success: true,
          message: 'Job deleted successfully'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to delete job',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.get('/api/jobs/status/:status', (req, res) => {
      try {
        const status = req.params.status as any;
        const validStatuses = ['Pending', 'Running', 'Completed', 'Failed', 'Retrying'];
        
        if (!validStatuses.includes(status)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid status',
            message: `Status must be one of: ${validStatuses.join(', ')}`
          });
        }

        const jobs = this.scheduler.getJobStorage().getJobsByStatus(status);
        res.json({
          success: true,
          data: jobs,
          count: jobs.length
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve jobs by status',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });


    this.app.post('/api/scheduler/start', (req, res) => {
      try {
        if (this.scheduler.isSchedulerRunning()) {
          return res.status(400).json({
            success: false,
            error: 'Scheduler already running',
            message: 'The scheduler is already active'
          });
        }

        this.scheduler.start();
        res.json({
          success: true,
          message: 'Scheduler started successfully'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to start scheduler',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.post('/api/scheduler/stop', (req, res) => {
      try {
        if (!this.scheduler.isSchedulerRunning()) {
          return res.status(400).json({
            success: false,
            error: 'Scheduler not running',
            message: 'The scheduler is already stopped'
          });
        }

        this.scheduler.stop();
        res.json({
          success: true,
          message: 'Scheduler stopped successfully'
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to stop scheduler',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.get('/api/scheduler/status', (req, res) => {
      try {
        const jobs = this.scheduler.getJobStorage().getAllJobs();
        const workers = this.scheduler.getWorkerManager().getAllWorkers();

        res.json({
          success: true,
          data: {
            running: this.scheduler.isSchedulerRunning(),
            jobs: {
              total: jobs.length,
              running: jobs.filter(j => j.status === 'Running').length,
              completed: jobs.filter(j => j.status === 'Completed').length,
              failed: jobs.filter(j => j.status === 'Failed').length,
              pending: jobs.filter(j => j.status === 'Pending').length,
              retrying: jobs.filter(j => j.status === 'Retrying').length
            },
            workers: {
              total: workers.length,
              online: workers.filter(w => w.status === 'Online').length,
              busy: workers.filter(w => w.status === 'Busy').length,
              offline: workers.filter(w => w.status === 'Offline').length
            }
          }
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to get scheduler status',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });


    this.app.get('/api/workers', (req, res) => {
      try {
        const workers = this.scheduler.getWorkerManager().getAllWorkers();
        res.json({
          success: true,
          data: workers,
          count: workers.length
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve workers',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.get('/api/workers/:id', (req, res) => {
      try {
        const worker = this.scheduler.getWorkerManager().getWorker(req.params.id);
        if (!worker) {
          return res.status(404).json({
            success: false,
            error: 'Worker not found',
            message: `Worker with ID ${req.params.id} does not exist`
          });
        }
        res.json({
          success: true,
          data: worker
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: 'Failed to retrieve worker',
          message: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    this.app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      console.error('API Error:', err);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message || 'An unexpected error occurred'
      });
    });

    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        message: `The endpoint ${req.method} ${req.originalUrl} does not exist`
      });
    });
  }

  start(port: number = 3001): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.server = this.app.listen(port, () => {
          console.log(`🚀 Job Scheduler API running on http://localhost:${port}`);
          console.log(`📊 API Documentation available at http://localhost:${port}/api/health`);
          resolve();
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          console.log('Job Scheduler API stopped');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
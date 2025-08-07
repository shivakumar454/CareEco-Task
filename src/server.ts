import { JobScheduler } from './services/JobScheduler';
import { JobAPI } from './api/JobAPI';

const scheduler = new JobScheduler();

const api = new JobAPI(scheduler);

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;

api.start(PORT)
  .then(() => {
    console.log('✅ Job Scheduler System started successfully!');
    console.log(`🌐 Frontend: http://localhost:5173`);
    console.log(`🔌 API: http://localhost:${PORT}`);
    console.log('\n📋 Available API Endpoints:');
    console.log('  GET    /api/health              - System health check');
    console.log('  GET    /api/jobs                - Get all jobs');
    console.log('  POST   /api/jobs                - Create new job');
    console.log('  GET    /api/jobs/:id            - Get specific job');
    console.log('  PUT    /api/jobs/:id            - Update job');
    console.log('  DELETE /api/jobs/:id            - Delete job');
    console.log('  GET    /api/jobs/status/:status - Get jobs by status');
    console.log('  POST   /api/scheduler/start     - Start scheduler');
    console.log('  POST   /api/scheduler/stop      - Stop scheduler');
    console.log('  GET    /api/scheduler/status    - Get scheduler status');
    console.log('  GET    /api/workers             - Get all workers');
    console.log('  GET    /api/workers/:id         - Get specific worker');
    console.log('\n🧪 Test with ThunderClient or any HTTP client!');
    
    scheduler.start();
    console.log('🔄 Job Scheduler engine started');
  })
  .catch((error) => {
    console.error('❌ Failed to start Job Scheduler System:', error);
    process.exit(1);
  });

process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down Job Scheduler System...');
  scheduler.stop();
  await api.stop();
  console.log('✅ Shutdown complete');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down Job Scheduler System...');
  scheduler.stop();
  await api.stop();
  console.log('✅ Shutdown complete');
  process.exit(0);
});
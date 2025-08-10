import cron from 'node-cron';

export function initCronJobs() {
  cron.schedule('*/30 * * * *', async () => {
    console.log('Running scheduled news sync...');
    
    try {
      const response = await fetch('http://localhost:3000/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Sync completed:', result);
      } else {
        console.error('Sync failed with status:', response.status);
      }
    } catch (error) {
      console.error('Cron job error:', error);
    }
  });

  console.log('Cron jobs initialized - syncing every 30 minutes');
}
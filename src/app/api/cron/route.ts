import { NextResponse } from 'next/server';
import { initCronJobs } from '@/lib/cron-job';

let cronInitialized = false;

export async function GET() {
  if (!cronInitialized) {
    initCronJobs();
    cronInitialized = true;
    return NextResponse.json({ message: 'Cron jobs initialized' });
  }
  
  return NextResponse.json({ message: 'Cron jobs already running' });
}
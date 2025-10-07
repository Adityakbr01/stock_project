// queues/emailQueue.ts
import { Queue, Worker, Job } from 'bullmq';
import { connectRedis } from '@/lib/redis';
import { sendEmail } from '@/services/email.service';
import logger from '@/utils/logger';
import _config from '@/config';

const redis = connectRedis();

export const emailQueue = new Queue(_config.ENV.Queues.QueuesNames.emailQueue, {
    connection: redis,
});

// Worker to process the jobs
export const emailWorker = new Worker(
    _config.ENV.Queues.QueuesNames.emailQueue,
    async (job: Job) => {
        const { to, subject, text } = job.data;
        await sendEmail(to, subject, text);
    },
    {
        connection: redis,
        concurrency: 5, // How many emails to send in parallel
    }
);

emailWorker.on('completed', (job) => {
    logger.info(`✅ Email job ${job.id} completed`);
});

emailWorker.on('failed', (job, err) => {
    logger.error(`❌ Email job ${job?.id} failed`, err);
});

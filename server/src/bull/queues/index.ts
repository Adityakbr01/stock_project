// queues/index.ts
import { Queue, Worker } from "bullmq";
import { connectRedis } from "@/lib/redis";
import { sendEmail } from "@/services/email.service";
// import { sendSMS } from "@/services/smsService";
import logger from "@/utils/logger";
import _config from "@/config";

const redis = connectRedis();

// 1️⃣ Email Queue
export const emailQueue = new Queue(_config.ENV.Queues.QueuesNames.emailQueue, { connection: redis });
export const emailWorker = new Worker(_config.ENV.Queues.QueuesNames.emailQueue, async job => {
    const { to, subject, text } = job.data;
    await sendEmail(to, subject, text);
}, { connection: redis, concurrency: 5 });

// // 2️⃣ SMS Queue
// export const smsQueue = new Queue(_config.ENV.Queues.QueuesNames.smsQueue, { connection: redis });
// export const smsWorker = new Worker(_config.ENV.Queues.QueuesNames.smsQueue, async job => {
//     const { phone, message } = job.data;
//     await sendSMS(phone, message);
// }, { connection: redis, concurrency: 3 });

// Event listeners
[emailWorker].forEach(worker => {
    worker.on('completed', job => logger.info(`✅ Job ${job.id} completed`));
    worker.on('failed', (job, err) => logger.error(`❌ Job ${job?.id} failed`, err));
});

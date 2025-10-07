// services/emailService.ts
import nodemailer from 'nodemailer';
import logger from '@/utils/logger';
import _config from '@/config';

const transporter = nodemailer.createTransport({
    // host: _config.ENV.SMTP_HOST,
    // port: Number(_config.ENV.SMTP_PORT),
    // secure: Number(_config.ENV.SMTP_PORT) === 465,  // on in PRODUCTION
    service: "gmail",
    auth: {
        user: _config.ENV.SMTP_USER,
        pass: _config.ENV.SMTP_PASS,
    },
});

// Send email
export const sendEmail = async (to: string, subject: string, text: string): Promise<void> => {
    try {
        const mailOptions = {
            from: _config.ENV.SMTP_USER, // fix: set 'from'
            to,
            subject,
            text,
        };

        await transporter.sendMail(mailOptions);
        logger.info(`Email sent to ${to}`);
    } catch (error) {
        logger.error('Error sending email', error);
        throw error;
    }
};
require('dotenv').config();
const express = require('express');
const TelegramBot = require('node-telegram-bot-api');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 3000;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const telegramToken = process.env.TELEGRAM_BOT_TOKEN;

// Hardcoded user details for single-user mode requirements
const USER_EMAIL = 'zulkifazher2@gmail.com';
const USER_PHONE = '+251982028772';

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials in backend/.env');
}

// Initialize Supabase Admin Client
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Initialize Telegram Bot (Optional)
let bot = null;
if (telegramToken) {
    bot = new TelegramBot(telegramToken, { polling: true });
}

// Initialize Email Transporter (Gmail example)
const mailTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // App Password
    }
});

// Initialize Twilio
const twilioClient = process.env.TWILIO_SID ? twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN) : null;

// --- CRON JOB ---
// Runs every minute to check for due reminders
cron.schedule('* * * * *', async () => {
    console.log('Checking for reminders...');
    const now = new Date().toISOString();

    const { data: reminders, error } = await supabase
        .from('reminders')
        .select('*, items(title, content)')
        .eq('active', true)
        .lte('date_run', now);

    if (error) {
        return console.error('Error fetching reminders:', error);
    }

    if (reminders && reminders.length > 0) {
        console.log(`Found ${reminders.length} due reminders.`);

        for (const reminder of reminders) {
            const title = reminder.items?.title || 'Untitled';
            const content = reminder.items?.content || '';

            try {
                if (reminder.method === 'email' && process.env.EMAIL_USER) {
                    await mailTransporter.sendMail({
                        from: process.env.EMAIL_USER,
                        to: USER_EMAIL,
                        subject: title,
                        text: content
                    });
                    console.log(`Email sent for ${title}`);
                }

                if (reminder.method === 'sms' && twilioClient) {
                    await twilioClient.messages.create({
                        body: `Reminder: ${title}`,
                        from: process.env.TWILIO_PHONE,
                        to: USER_PHONE
                    });
                    console.log(`SMS sent for ${title}`);
                }

                // Mark as inactive after sending
                await supabase
                    .from('reminders')
                    .update({ active: false })
                    .eq('id', reminder.id);

            } catch (err) {
                console.error(`Failed to send reminder ${reminder.id}:`, err.message);
            }
        }
    }
});

// Bot Commands (Keep existing logic)
if (bot) {
    bot.onText(/\/start/, (msg) => {
        const chatId = msg.chat.id;
        bot.sendMessage(chatId, "Welcome to NoteBook! 📝\n\nClick the button below to open the Mini App and manage your notes.", {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "Open NoteBook", web_app: { url: process.env.WEBAPP_URL || "https://your-app.vercel.app" } }]
                ]
            }
        });
    });
}

app.get('/', (req, res) => {
    res.send('NoteBook Backend is running with Reminders.');
});

app.listen(port, () => {
    console.log(`Backend listening at http://localhost:${port}`);
});

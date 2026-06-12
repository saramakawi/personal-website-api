import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Resend } from 'resend';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors({
  origin: [
    'https://saramakawi.com',
    'https://www.saramakawi.com',
    'http://localhost:5173',
  ],
}));

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!email.includes('@')) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  try {
    await resend.emails.send({
      from: 'Sara Makawi - Get in Touch <contact@saramakawi.com>', // Resend test sender
      to: process.env.CONTACT_EMAIL || 'saramakawi@alumni.usc.edu',
      replyTo: email, // so you can reply directly to the sender
      subject: `New Message from ${name}`,
      text: `From: ${name} (${email})\n\n${message}`,
    });

    res.status(201).json({ success: true, message: 'Message sent!' });
  } catch (err) {
    console.error('Email send failed:', err);
    res.status(500).json({ error: 'Failed to send message.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
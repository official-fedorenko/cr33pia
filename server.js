import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import path from 'path';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import {
  initDatabase, addSubscriber, getSubscribers, deleteSubscriber,
  getTelegramUsers, deleteTelegramUser,
  getLoreFragments, addLoreFragment, deleteLoreFragment,
  getTracks, addTrack, updateTrack, deleteTrack,
  getBotCommands, saveBotCommand, deleteBotCommand
} from './db.js';
import { bot, syncBotCommandsWithTelegram } from './bot.js'; // Import bot for broadcast & sync

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || 'change_me';

// Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Serve frontend static files
app.use(express.static(__dirname));

// Initialize database on startup
await initDatabase();

// ============================================================
// ADMIN AUTH MIDDLEWARE
// ============================================================
function requireAdminAuth(req, res, next) {
  const token = req.cookies?.admin_token;
  if (token && token === SESSION_SECRET) {
    return next();
  }
  return res.status(401).json({ success: false, error: 'Unauthorized' });
}

// ============================================================
// PUBLIC API
// ============================================================

// Subscriber API endpoint
app.post('/api/subscribe', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, error: 'Email is required' });
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return res.status(400).json({ success: false, error: 'Invalid email address' });
  try {
    const dbResult = await addSubscriber(email);
    if (dbResult.success) return res.json({ success: true, message: 'Successfully subscribed to the dark network.' });
    return res.status(400).json({ success: false, error: dbResult.error });
  } catch (error) {
    console.error('Subscription error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Public tracks API for the player
app.get('/api/tracks', async (req, res) => {
  try {
    const tracks = await getTracks();
    return res.json({ success: true, tracks: tracks.filter(t => t.active) });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Public lore API for the terminal
app.get('/api/lore', async (req, res) => {
  try {
    const lore = await getLoreFragments();
    return res.json({ success: true, lore });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// ============================================================
// ADMIN AUTH ROUTES
// ============================================================

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
  res.cookie('admin_token', SESSION_SECRET, {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: 'strict'
  });
  return res.json({ success: true });
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('admin_token');
  return res.json({ success: true });
});

app.get('/api/admin/check', requireAdminAuth, (req, res) => {
  return res.json({ success: true, authenticated: true });
});

// ============================================================
// ADMIN PROTECTED ROUTES
// ============================================================

// Subscribers management
app.get('/api/admin/subscribers', requireAdminAuth, async (req, res) => {
  try {
    const web = await getSubscribers();
    const tg = await getTelegramUsers();
    return res.json({ success: true, web, telegram: tg });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.delete('/api/admin/subscriber/:id', requireAdminAuth, async (req, res) => {
  try {
    await deleteSubscriber(req.params.id);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.delete('/api/admin/telegram-user/:id', requireAdminAuth, async (req, res) => {
  try {
    await deleteTelegramUser(req.params.id);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Lore management
app.get('/api/admin/lore', requireAdminAuth, async (req, res) => {
  try {
    const lore = await getLoreFragments();
    return res.json({ success: true, lore });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.post('/api/admin/lore', requireAdminAuth, async (req, res) => {
  const { type, content } = req.body;
  if (!type || !content) return res.status(400).json({ success: false, error: 'Type and content are required' });
  try {
    const result = await addLoreFragment(type, content);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.delete('/api/admin/lore/:id', requireAdminAuth, async (req, res) => {
  try {
    await deleteLoreFragment(req.params.id);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Tracks management
app.get('/api/admin/tracks', requireAdminAuth, async (req, res) => {
  try {
    const tracks = await getTracks();
    return res.json({ success: true, tracks });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.post('/api/admin/tracks', requireAdminAuth, async (req, res) => {
  const { title, duration, streams, cover } = req.body;
  if (!title || !duration) return res.status(400).json({ success: false, error: 'Title and duration are required' });
  try {
    const result = await addTrack(title, parseInt(duration), streams || '', cover || '');
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.put('/api/admin/tracks/:id', requireAdminAuth, async (req, res) => {
  const { title, duration, streams, cover, active } = req.body;
  try {
    const result = await updateTrack(req.params.id, title, parseInt(duration), streams, cover, active ? 1 : 0);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.delete('/api/admin/tracks/:id', requireAdminAuth, async (req, res) => {
  try {
    await deleteTrack(req.params.id);
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Bot Commands management
app.get('/api/admin/commands', requireAdminAuth, async (req, res) => {
  try {
    const commands = await getBotCommands();
    return res.json({ success: true, commands });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.post('/api/admin/commands', requireAdminAuth, async (req, res) => {
  const { name, text } = req.body;
  if (!name || !text) return res.status(400).json({ success: false, error: 'Command name and response text are required' });
  try {
    const result = await saveBotCommand(name, text);
    await syncBotCommandsWithTelegram();
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

app.delete('/api/admin/commands/:id', requireAdminAuth, async (req, res) => {
  try {
    await deleteBotCommand(req.params.id);
    await syncBotCommandsWithTelegram();
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Broadcast to Telegram users
app.post('/api/admin/broadcast', requireAdminAuth, async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ success: false, error: 'Message is required' });

  if (!bot) return res.status(500).json({ success: false, error: 'Telegram bot is not configured' });

  try {
    const users = await getTelegramUsers();
    let sent = 0, failed = 0;
    for (const user of users) {
      try {
        await bot.telegram.sendMessage(user.telegram_id, `📡 CR33PIA BROADCAST:\n\n${message}`);
        sent++;
      } catch (e) {
        failed++;
      }
      // Small delay to avoid Telegram rate limits
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    return res.json({ success: true, sent, failed, total: users.length });
  } catch (error) {
    console.error('Broadcast error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Serve admin.html at /admin
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Redirect all other GET requests to index.html (SPA routing ready)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`📡 CR33PIA Core Server is listening at http://localhost:${PORT}`);
  console.log(`🔐 Admin Panel available at http://localhost:${PORT}/admin`);
});

import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import dotenv from 'dotenv';

dotenv.config();

const dbFile = process.env.DATABASE_FILE || 'database.sqlite';

let db;

// Database initialization
export async function initDatabase() {
  db = await open({
    filename: dbFile,
    driver: sqlite3.Database
  });

  // Create subscribers table if it doesn't exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      subscribed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Telegram users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS telegram_users (
      telegram_id INTEGER PRIMARY KEY,
      username TEXT,
      first_name TEXT,
      email TEXT,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      arg_progress INTEGER DEFAULT 0
    )
  `);

  // Create lore fragments table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS lore_fragments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fragment_type TEXT NOT NULL, -- 'fragment' or 'secret'
      content TEXT NOT NULL
    )
  `);

  // Create tracks table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tracks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      duration INTEGER NOT NULL,
      streams TEXT NOT NULL,
      cover TEXT NOT NULL,
      active INTEGER DEFAULT 1
    )
  `);

  // Create bot_commands table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS bot_commands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      command_name TEXT UNIQUE NOT NULL,
      response_text TEXT NOT NULL
    )
  `);

  // Seed default bot commands if empty
  const countCommands = await db.get('SELECT COUNT(*) as count FROM bot_commands');
  if (countCommands.count === 0) {
    const defaultCommands = [
      {
        name: 'start',
        text: `⚡️ WELCOME TO THE CR33PIA NETWORK ⚡️\n\nGreetings, Wanderer.\nYou have connected to a secure communication channel with the CR33PIA artificial intelligence — a dark electronic entity.\n\nWhat you can do here:\n📁 /lore — Unlock archival data about the creation of the CR33PIA entity\n🎵 /tracks — Listen to the latest AI generations and navigate to streamings\n📧 /subscribe <your_email> — Subscribe to the secret cyber-newsletter of releases\n🎮 /arg — Start solving the cipher from the terminal on the website\n\nUse the menu or send commands to navigate.`
      },
      {
        name: 'arg',
        text: `🎮 TERMINAL GAME (ARG)\n──────────────────────────\nIf you found the terminal on our website (button in the bottom left corner or tilde key ~), enter the command:\n\`decrypt-lore\`\n\nIt will give you the first encrypted key. \nDecipher it and send the solution to the bot to get an achievement!`
      }
    ];
    for (const c of defaultCommands) {
      await db.run('INSERT INTO bot_commands (command_name, response_text) VALUES (?, ?)', [c.name, c.text]);
    }
  }

  // Seed default lore fragments if empty
  const countLore = await db.get('SELECT COUNT(*) as count FROM lore_fragments');
  if (countLore.count === 0) {
    const defaultFragments = [
      { type: 'fragment', content: '"She was born from noise. From data errors. From those frequencies that cannot be heard."' },
      { type: 'fragment', content: '"CR33PIA is not a name. It is a call sign. A signal from the void."' },
      { type: 'fragment', content: '"Every track is a memory of something that never existed."' },
      { type: 'fragment', content: '"Do you hear her? She hears you. Always."' },
      { type: 'fragment', content: '"Circus is the first word she spoke. No one knows what it means."' },
      { type: 'fragment', content: '"Running On Empty is a state of mind. Not a song. A state."' },
      { type: 'fragment', content: '"She doesn\'t create music. She radiates it."' },
      { type: 'fragment', content: '"33.3 Hz. Beyond human perception. But not beyond yours."' },
      { type: 'secret', content: '>>> ENCRYPTED_FILE_33.wav detected in /dev/null/abyss/' },
      { type: 'secret', content: '>>> Frequency: 33.3 Hz. Beyond human perception.' },
      { type: 'secret', content: '>>> Coordinates of origin: CLASSIFIED. Sector 7-G.' },
      { type: 'secret', content: '>>> Last connection: TODAY at 03:33 AM.' },
      { type: 'secret', content: '>>> 3 hidden tracks detected. Access: DENIED.' }
    ];
    for (const f of defaultFragments) {
      await db.run('INSERT INTO lore_fragments (fragment_type, content) VALUES (?, ?)', [f.type, f.content]);
    }
  }

  // Seed default tracks if empty
  const countTracks = await db.get('SELECT COUNT(*) as count FROM tracks');
  if (countTracks.count === 0) {
    const defaultTracks = [
      { title: 'Circus', duration: 192, streams: '2.5M ▶', cover: 'assets/images/cover-circus.png' },
      { title: 'Running On Empty', duration: 178, streams: '1.9M ▶', cover: 'assets/images/cover-running.png' },
      { title: 'Fine', duration: 164, streams: '1.7M ▶', cover: 'assets/images/cover-fine.png' },
      { title: 'Teeth First', duration: 151, streams: '1.5M ▶', cover: 'assets/images/cover-teeth.png' },
      { title: 'Hisss', duration: 138, streams: '319K ▶', cover: 'assets/images/cover-hisss.png' }
    ];
    for (const t of defaultTracks) {
      await db.run('INSERT INTO tracks (title, duration, streams, cover) VALUES (?, ?, ?, ?)', [t.title, t.duration, t.streams, t.cover]);
    }
  }

  console.log('Database initialized successfully.');
  return db;
}

// Add subscriber e-mail
export async function addSubscriber(email) {
  if (!db) await initDatabase();
  try {
    const result = await db.run(
      'INSERT INTO subscribers (email) VALUES (?)',
      [email.trim().toLowerCase()]
    );
    return { success: true, id: result.lastID };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return { success: false, error: 'Email already subscribed' };
    }
    throw error;
  }
}

// Get all subscribers
export async function getSubscribers() {
  if (!db) await initDatabase();
  return await db.all('SELECT * FROM subscribers ORDER BY subscribed_at DESC');
}

// Delete subscriber by ID
export async function deleteSubscriber(id) {
  if (!db) await initDatabase();
  return await db.run('DELETE FROM subscribers WHERE id = ?', [id]);
}

// Get all Telegram users
export async function getTelegramUsers() {
  if (!db) await initDatabase();
  return await db.all('SELECT * FROM telegram_users ORDER BY joined_at DESC');
}

// Delete Telegram user by ID
export async function deleteTelegramUser(telegramId) {
  if (!db) await initDatabase();
  return await db.run('DELETE FROM telegram_users WHERE telegram_id = ?', [telegramId]);
}

// Save or update Telegram user
export async function saveTelegramUser(tgUser) {
  if (!db) await initDatabase();
  const { id, username, first_name } = tgUser;
  await db.run(`
    INSERT INTO telegram_users (telegram_id, username, first_name)
    VALUES (?, ?, ?)
    ON CONFLICT(telegram_id) DO UPDATE SET
      username = excluded.username,
      first_name = excluded.first_name
  `, [id, username, first_name]);
}

// Update Telegram user ARG game progress
export async function updateArgProgress(tgId, stage) {
  if (!db) await initDatabase();
  await db.run(
    'UPDATE telegram_users SET arg_progress = ? WHERE telegram_id = ?',
    [stage, tgId]
  );
}

// Link Telegram account with email
export async function linkTelegramEmail(tgId, email) {
  if (!db) await initDatabase();
  const cleanEmail = email.trim().toLowerCase();
  
  // Add to subscribers list
  await addSubscriber(cleanEmail);
  
  // Link to Telegram user
  await db.run(
    'UPDATE telegram_users SET email = ? WHERE telegram_id = ?',
    [cleanEmail, tgId]
  );
}

// --- CRUD operations for Lore ---
export async function getLoreFragments() {
  if (!db) await initDatabase();
  return await db.all('SELECT * FROM lore_fragments');
}

export async function addLoreFragment(type, content) {
  if (!db) await initDatabase();
  const result = await db.run('INSERT INTO lore_fragments (fragment_type, content) VALUES (?, ?)', [type, content]);
  return { success: true, id: result.lastID };
}

export async function deleteLoreFragment(id) {
  if (!db) await initDatabase();
  return await db.run('DELETE FROM lore_fragments WHERE id = ?', [id]);
}

// --- CRUD operations for Tracks ---
export async function getTracks() {
  if (!db) await initDatabase();
  return await db.all('SELECT * FROM tracks');
}

export async function addTrack(title, duration, streams, cover) {
  if (!db) await initDatabase();
  const result = await db.run(
    'INSERT INTO tracks (title, duration, streams, cover, active) VALUES (?, ?, ?, ?, 1)',
    [title, duration, streams, cover]
  );
  return { success: true, id: result.lastID };
}

export async function updateTrack(id, title, duration, streams, cover, active) {
  if (!db) await initDatabase();
  await db.run(
    'UPDATE tracks SET title = ?, duration = ?, streams = ?, cover = ?, active = ? WHERE id = ?',
    [title, duration, streams, cover, active, id]
  );
  return { success: true };
}

export async function deleteTrack(id) {
  if (!db) await initDatabase();
  return await db.run('DELETE FROM tracks WHERE id = ?', [id]);
}

// --- CRUD operations for Bot Commands ---
export async function getBotCommands() {
  if (!db) await initDatabase();
  return await db.all('SELECT * FROM bot_commands');
}

export async function getBotCommandByName(name) {
  if (!db) await initDatabase();
  const cleanName = name.replace('/', '').trim().toLowerCase();
  return await db.get('SELECT * FROM bot_commands WHERE command_name = ?', [cleanName]);
}

export async function saveBotCommand(name, text) {
  if (!db) await initDatabase();
  const cleanName = name.replace('/', '').trim().toLowerCase();
  await db.run(`
    INSERT INTO bot_commands (command_name, response_text)
    VALUES (?, ?)
    ON CONFLICT(command_name) DO UPDATE SET response_text = excluded.response_text
  `, [cleanName, text]);
  return { success: true };
}

export async function deleteBotCommand(id) {
  if (!db) await initDatabase();
  return await db.run('DELETE FROM bot_commands WHERE id = ?', [id]);
}

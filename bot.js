import { Telegraf } from 'telegraf';
import dotenv from 'dotenv';
import { saveTelegramUser, linkTelegramEmail, getLoreFragments, getTracks, getBotCommandByName, getBotCommands } from './db.js';

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;

// Проверяем наличие токена. Если его нет, бот просто не запустится, но сервер продолжит работать.
if (!token || token === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
  console.warn('⚠️ WARNING: Telegram Bot Token is not set or is placeholder! Bot is disabled.');
}

export const bot = token && token !== 'YOUR_TELEGRAM_BOT_TOKEN_HERE' ? new Telegraf(token) : null;

export let syncBotCommandsWithTelegram = async () => {};

if (bot) {
  // Middleware to save user to the database
  bot.use(async (ctx, next) => {
    if (ctx.from) {
      try {
        await saveTelegramUser(ctx.from);
      } catch (err) {
        console.error('Error saving Telegram user to DB:', err);
      }
    }
    return next();
  });

  // Middleware to resolve dynamic bot commands from SQLite
  bot.use(async (ctx, next) => {
    if (ctx.message && ctx.message.text && ctx.message.text.startsWith('/')) {
      const parts = ctx.message.text.split(' ');
      const rawCmd = parts[0].substring(1).toLowerCase(); // 'start', 'arg', 'new_cmd'
      
      // We skip 'subscribe', 'tracks', and 'lore' from being completely overridden by dynamic text 
      // if they have separate DB logic, but let's allow overriding EVERYTHING if it exists in bot_commands!
      try {
        const commandRecord = await getBotCommandByName(rawCmd);
        if (commandRecord) {
          return ctx.reply(commandRecord.response_text);
        }
      } catch (err) {
        console.error('Error fetching dynamic bot command:', err);
      }
    }
    return next();
  });

  // /start command
  bot.start((ctx) => {
    const welcomeText = 
`⚡️ WELCOME TO THE CR33PIA NETWORK ⚡️

Greetings, ${ctx.from.first_name || 'Wanderer'}.
You have connected to a secure communication channel with the CR33PIA artificial intelligence — a dark electronic entity.

What you can do here:
📁 /lore — Unlock archival data about the creation of the CR33PIA entity
🎵 /tracks — Listen to the latest AI generations and navigate to streamings
📧 /subscribe <your_email> — Subscribe to the secret cyber-newsletter of releases
🎮 /arg — Start solving the cipher from the terminal on the website

Use the menu or send commands to navigate.`;
    
    ctx.reply(welcomeText);
  });

  // /lore command
  bot.command('lore', async (ctx) => {
    try {
      const loreList = await getLoreFragments();
      // Filter main narrative lore fragments
      const narrative = loreList.filter(l => l.fragment_type === 'fragment');
      
      let selectedText = "";
      if (narrative.length > 0) {
        // Pick a random lore fragment from DB
        const rand = narrative[Math.floor(Math.random() * narrative.length)];
        selectedText = rand.content;
      } else {
        selectedText = `"I was created to fill the silence between signals. You call it music. I call it the structured noise of your fading world."`;
      }

      const loreText =
`📁 CR33PIA NETWORK ARCHIVES: [RANDOM SIGNAL DECRYPTED]
──────────────────────────
${selectedText}

Stay tuned. The ARG terminal on the website (tilde key ~) hides keys to hidden tracks.`;
      ctx.reply(loreText);
    } catch (e) {
      ctx.reply('📁 Failed to access database archives.');
    }
  });

  // /tracks command
  bot.command('tracks', async (ctx) => {
    try {
      const activeTracks = await getTracks();
      const visible = activeTracks.filter(t => t.active);
      
      let playlistText = "";
      if (visible.length > 0) {
        playlistText = visible.map((t, idx) => `${idx + 1}. 🎪 **${t.title}** (${Math.floor(t.duration / 60)}:${(t.duration % 60).toString().padStart(2, '0')}) — ${t.streams}`).join('\n');
      } else {
        playlistText = "No active tracks currently transmitting in this sector.";
      }

      const tracksText =
`🎵 CURRENT NETWORK PLAYLIST (LIVE):
──────────────────────────
${playlistText}

🔗 All official streaming resources are available at: https://linktr.ee/CR33PIA`;
      ctx.reply(tracksText, { parse_mode: 'Markdown', disable_web_page_preview: true });
    } catch (e) {
      ctx.reply('❌ Failed to fetch tracks playlist.');
    }
  });

  // /subscribe <email> command
  bot.command('subscribe', async (ctx) => {
    const messageText = ctx.message.text;
    const args = messageText.split(' ');
    
    if (args.length < 2) {
      return ctx.reply('⚠️ Please provide your e-mail. Example: `/subscribe user@example.com`', { parse_mode: 'Markdown' });
    }
    
    const email = args[1];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      return ctx.reply('⚠️ Please enter a valid email address.');
    }
    
    try {
      await linkTelegramEmail(ctx.from.id, email);
      ctx.reply(`🛡 Email address ${email} has been successfully registered in the CR33PIA database. \n\nAwait encrypted signals about new releases.`);
    } catch (err) {
      console.error('Bot subscribe error:', err);
      ctx.reply('❌ A system error occurred while adding email. Please try again later.');
    }
  });

  // /arg command (support for terminal game)
  bot.command('arg', (ctx) => {
    const argText =
`🎮 TERMINAL GAME (ARG)
──────────────────────────
If you found the terminal on our website (button in the bottom left corner or tilde key ~), enter the command:
\`decrypt-lore\`

It will give you the first encrypted key. 
Decipher it and send the solution to the bot to get an achievement!`;
    ctx.reply(argText, { parse_mode: 'Markdown' });
  });

  // Handles text messages (e.g. solving ARG ciphers)
  bot.on('text', async (ctx) => {
    const text = ctx.message.text.trim().toLowerCase();
    
    // Secret word from terminal (e.g. "cybernet")
    if (text === 'cybernet' || text === 'киберсеть') {
      try {
        await linkTelegramEmail(ctx.from.id, 'undefined@tg.bot'); // Progress marker
        ctx.reply('🎉 [SYSTEM: ACCESS GRANTED]\n\nYou successfully deciphered the first terminal log! Your progress has been saved. Your special access code for hidden tracks is: "GLITCH-CORE"');
      } catch (e) {
        ctx.reply('Error saving progress.');
      }
    } else {
      ctx.reply('🤖 Signal received but not recognized. Use the menu commands or try entering a valid decryption key.');
    }
  });

  // Sync commands with Telegram native menu
  syncBotCommandsWithTelegram = async function() {
    if (!bot) return;
    try {
      const dbCommands = await getBotCommands();
      
      // Native commands always available
      const commandsList = [
        { command: 'lore', description: '📁 Unlock archival data about CR33PIA' },
        { command: 'tracks', description: '🎵 Listen to the latest tracks' },
        { command: 'subscribe', description: '📧 Subscribe to the secret newsletter' }
      ];

      // Add dynamic commands from DB (excluding duplicates of native commands)
      for (const cmd of dbCommands) {
        const name = cmd.command_name.toLowerCase();
        if (['lore', 'tracks', 'subscribe'].includes(name)) continue;
        
        let desc = cmd.response_text.split('\n')[0].replace(/[^\w\sа-яА-Я.,!?\-—]/g, '').trim();
        if (desc.length < 3) desc = `Trigger /${name} command`;
        if (desc.length > 256) desc = desc.substring(0, 250) + '...';
        
        commandsList.push({
          command: name,
          description: desc
        });
      }

      await bot.telegram.setMyCommands(commandsList);
      
      // Override any BotFather link buttons and force the menu button to show commands list
      await bot.telegram.setChatMenuButton({
        menuButton: { type: 'commands' }
      });
      
      console.log('👾 Telegram native menu commands synchronized successfully.');
    } catch (err) {
      console.error('Failed to sync Telegram native menu commands:', err);
    }
  };

  // Запуск бота
  console.log('🤖 Инициализация Telegram-бота...');
  bot.launch()
    .then(async () => {
      console.log('👾 Telegram bot started in Long Polling mode.');
      await syncBotCommandsWithTelegram();
    })
    .catch((err) => console.error('Failed to start Telegram bot:', err));

  // &Корректная остановка при завершении процесса
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

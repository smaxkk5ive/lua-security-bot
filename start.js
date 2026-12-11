// Lua Security bot launcher - base URL and defaults set automatically.
process.env.API_BASE = process.env.API_BASE || 'https://lua-security.vercel.app';
process.env.OWNER_IDS = process.env.OWNER_IDS || '1207803375807373415';
require('./bot-secure.js');

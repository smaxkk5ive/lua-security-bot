/**
 * Lua Security Production Launcher
 */

const fs = require('fs');
const path = require('path');

console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║       LUA SECURITY Secure Launcher v3.0                 ║');
console.log('╚══════════════════════════════════════════════════════════╝');

const required = ['BOT_TOKEN', 'API_BASE', 'API_SECRET'];
const missing = required.filter(k => !process.env[k]);

if (missing.length) {
  console.error('❌ Missing environment variables:');
  missing.forEach(k => console.error('   - ' + k));
  console.error('\nSet them before running:');
  console.error('   export BOT_TOKEN="your_bot_token"');
  console.error('   export API_BASE="https://your-api.com"');
  console.error('   export API_SECRET="your_api_secret"');
  process.exit(1);
}

console.log('✅ Environment validated');
console.log('   Node: ' + process.version);
console.log('   Platform: ' + process.platform + ' ' + process.arch);
console.log('   PID: ' + process.pid);
console.log('');

const bundlePath = path.join(__dirname, 'lua-security-1796966758603.js');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Bundle not found:', bundlePath);
  process.exit(1);
}

console.log('🔐 Loading secure bundle...');
console.log('══════════════════════════════════════════════════════════');

require(bundlePath);

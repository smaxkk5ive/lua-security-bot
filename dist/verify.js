/**
 * Lua Security Integrity Verifier
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔍 LUA SECURITY Integrity Verification');
console.log('═══════════════════════════════════');

const bundlePath = path.join(__dirname, 'lua-security-1796966758603.js');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Bundle not found');
  process.exit(1);
}

const content = fs.readFileSync(bundlePath, 'utf8');
const hash = crypto.createHash('sha256').update(content).digest('hex');

console.log('Bundle: ' + 'lua-security-1796966758603.js');
console.log('SHA256: ' + hash);
console.log('Size: ' + (content.length / 1024).toFixed(2) + ' KB');
console.log('');

const manifest = {
  "bot-secure.js": {
    "hash": "d500dc1d3543451004c3f9bef7d9617ea7abedcafc1e31248b83e5c050f46b27",
    "size": 36741,
    "modified": 1796966703088.3352
  },
  "kingmor-extras.js": {
    "hash": "263609ce9021ce27f44ec2ad987a5fae6a245126ccb2c064176e92f2e7b9ebd2",
    "size": 12439,
    "modified": 1796966732120.3345
  },
  "package.json": {
    "hash": "915824733dbd430a8de362bbefac423effd6ab8ccae8481335c01baeb2e491bb",
    "size": 737,
    "modified": 1796965880480.3542
  }
};
let valid = true;

for (const [file, meta] of Object.entries(manifest)) {
  const fp = path.join(__dirname, file);
  if (fs.existsSync(fp)) {
    const h = crypto.createHash('sha256').update(fs.readFileSync(fp, 'utf8')).digest('hex');
    const ok = h === meta.hash;
    console.log('  ' + (ok ? '✅' : '❌') + ' ' + file + ': ' + (ok ? 'VALID' : 'MODIFIED'));
    if (!ok) valid = false;
  } else {
    console.log('  ⚠️  ' + file + ': NOT FOUND');
  }
}

console.log('═══════════════════════════════════');
if (valid) { console.log('✅ All checks passed'); process.exit(0); }
else { console.log('❌ Verification failed'); process.exit(1); }

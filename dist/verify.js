/**
 * VALUTMOR Integrity Verifier
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔍 VALUTMOR Integrity Verification');
console.log('═══════════════════════════════════');

const bundlePath = path.join(__dirname, 'valutmor-1796964735954.js');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Bundle not found');
  process.exit(1);
}

const content = fs.readFileSync(bundlePath, 'utf8');
const hash = crypto.createHash('sha256').update(content).digest('hex');

console.log('Bundle: ' + 'valutmor-1796964735954.js');
console.log('SHA256: ' + hash);
console.log('Size: ' + (content.length / 1024).toFixed(2) + ' KB');
console.log('');

const manifest = {
  "bot-secure.js": {
    "hash": "c2c4874585a75e62e5b8ec764967a3dcb24d85c4548cafa908f3e5aedae808de",
    "size": 36729,
    "modified": 1796964343732.39
  },
  "kingmor-extras.js": {
    "hash": "c5b1f0c259a916b2bbb37221faaddedadae7aadd66c892caf154167d49fd1d9f",
    "size": 12424,
    "modified": 1796963807529.5625
  },
  "package.json": {
    "hash": "e9d1a35406690b86fa30c4f975d9d4ef0ad60c1694d95370846d919a48b30aaa",
    "size": 288,
    "modified": 1796963807529.5625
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

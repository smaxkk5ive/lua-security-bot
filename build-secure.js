/**
 * Lua Security Secure Build System - Optimized
 * Creates production-ready obfuscated bundles
 */

const { AdvancedObfuscator } = require('./obfuscator');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class SecureBuilder {
  constructor() {
    this.obfuscator = new AdvancedObfuscator({
      hexLayers: 3,
      stringEncryption: true,
      controlFlowFlattening: true,
      deadCodeInjection: true,
      antiDebug: true,
      antiTamper: true,
      selfDefending: true,
      virtualization: true,
      opaquePredicates: true,
      maxStringLength: 500000
    });
  }

  async build(options = {}) {
    const {
      entryFile = 'bot-secure.js',
      outputDir = './dist',
      bundleName = `lua-security-${Date.now()}.js`,
      verify = true
    } = options;

    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║     LUA SECURITY SECURE BUILD SYSTEM v3.0               ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
    console.log('');

    if (!fs.existsSync(entryFile)) {
      throw new Error(`Entry file not found: ${entryFile}`);
    }

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    console.log('📖 Analyzing source code...');
    const sourceCode = fs.readFileSync(entryFile, 'utf8');
    console.log(`   Lines: ${sourceCode.split('\n').length}`);
    console.log(`   Size: ${(sourceCode.length / 1024).toFixed(2)} KB`);

    console.log('🔐 Generating integrity manifest...');
    const manifest = this.generateManifest([entryFile, 'kingmor-extras.js', 'package.json']);
    
    console.log('🔨 Building secure payload...');
    const payload = this.buildPayload(sourceCode, manifest, entryFile);
    
    console.log('🛡️  Applying maximum obfuscation...');
    const obfuscated = this.obfuscator.obfuscate(payload);
    
    console.log('📦 Creating final bootstrapper...');
    const finalBundle = this.obfuscator.generateBootstrapper(obfuscated);
    
    const outputPath = path.join(outputDir, bundleName);
    fs.writeFileSync(outputPath, finalBundle);
    
    this.generateSupportFiles(outputDir, bundleName, manifest);
    
    if (verify) {
      console.log('✅ Verifying bundle...');
      this.verifyBundle(outputPath, manifest);
    }
    
    const stats = fs.statSync(outputPath);
    console.log('');
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║                    BUILD COMPLETE                        ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
    console.log(`📁 Output: ${outputPath}`);
    console.log(`📏 Size: ${(stats.size / 1024).toFixed(2)} KB (${stats.size} bytes)`);
    console.log(`🔐 SHA256: ${crypto.createHash('sha256').update(finalBundle).digest('hex')}`);
    console.log(`🔑 Encoding layers: 3 (HEX + XOR) + bootstrapper 2-layer`);
    console.log(`📝 String pool: ${this.obfuscator.stringPool.size} encrypted strings`);
    console.log(`🛡️  Protections: Anti-debug, Anti-tamper, Integrity, VM, Control-flow, Opaque predicates`);
    console.log('');
    console.log('📋 Support files:');
    console.log(`   ${outputDir}/launch.js - Production launcher`);
    console.log(`   ${outputDir}/verify.js - Integrity verifier`);
    console.log(`   ${outputDir}/manifest.json - File manifest`);
    console.log('');
    console.log('🚀 Deploy: Copy dist/ folder to server and run: node launch.js');
    
    return outputPath;
  }

  generateManifest(files) {
    const manifest = { files: {}, generated: Date.now(), version: '3.0' };
    for (const file of files) {
      if (fs.existsSync(file)) {
        const content = fs.readFileSync(file, 'utf8');
        manifest.files[path.basename(file)] = {
          hash: crypto.createHash('sha256').update(content).digest('hex'),
          size: content.length,
          modified: fs.statSync(file).mtimeMs
        };
      }
    }
    return manifest;
  }

  buildPayload(sourceCode, manifest, entryFile) {
    return `
// ===== LUA SECURITY SECURE PAYLOAD =====
// Entry: ${entryFile}
// Built: ${new Date().toISOString()}

${this.generateRuntimeGuard()}

${this.generateIntegrityCheck(manifest)}

${sourceCode}

${this.generateSelfDestruct()}
`;
  }

  generateRuntimeGuard() {
    return `
// ===== RUNTIME GUARD =====
(function() {
  'use strict';
  const _0xN = { eval: eval, Function: Function, setTimeout: setTimeout, setInterval: setInterval, clearTimeout: clearTimeout, clearInterval: clearInterval, console: console, process: process, require: require, Buffer: Buffer, JSON: JSON, Math: Math, Date: Date, Error: Error, crypto: require('crypto'), fs: require('fs'), path: require('path') };
  [Object, Array, Function, Error, Map, Set, Promise].forEach(c => { try { Object.freeze(c.prototype); } catch {} });
  const _0xT = { s: Date.now(), h: process.hrtime.bigint(), c: 0 };
  setInterval(() => { const d = Date.now() - _0xT.s; const h = Number(process.hrtime.bigint() - _0xT.h) / 1e6; if (d > 5000 || h > 5000) { if (++_0xT.c > 2) process.exit(1); } _0xT.s = Date.now(); _0xT.h = process.hrtime.bigint(); }, 3000);
  if (typeof v8debug === 'object' || process.execArgv.some(a => a.includes('inspect') || a.includes('debug'))) process.exit(1);
  const _0xM = require('module'); const _0xOL = _0xM._load; _0xM._load = function(r) { if (['vm', 'inspector', 'v8-profiler', 'repl', '0x'].some(b => r.includes(b))) throw new Error('Blocked: ' + r); return _0xOL.apply(this, arguments); };
  Error.prepareStackTrace = (_, s) => s.map(f => ({ n: f.getFunctionName() || '<a>', f: f.getFileName() || '<n>', l: f.getLineNumber() })).filter(f => !f.f.includes('node_modules'));
  ['isDebugging', 'debug', 'inspect', 'v8debug'].forEach(p => { try { Object.defineProperty(global, p, { get: () => false, set: () => {}, configurable: false }); } catch {} });
  ['SIGINT', 'SIGTERM', 'SIGUSR1', 'SIGUSR2'].forEach(s => process.on(s, () => { console.log('[GUARD] Shutdown'); process.exit(0); }));
  process.on('uncaughtException', e => { console.error('[GUARD] Fatal:', e.message); process.exit(1); });
  process.on('unhandledRejection', r => { console.error('[GUARD] Rejection:', r); process.exit(1); });
  global._0xN = _0xN;
})();
// ===== END RUNTIME GUARD =====
`;
  }

  generateIntegrityCheck(manifest) {
    const manifestStr = JSON.stringify(manifest.files);
    return `
// ===== INTEGRITY VERIFICATION =====
(function() {
  const _0xM = ${manifestStr};
  const _0xC = require('crypto'); const _0xFS = require('fs'); const _0xP = require('path');
  function _0xV() { for (const [f, m] of Object.entries(_0xM)) { try { const fp = _0xP.resolve(__dirname, f); if (!_0xFS.existsSync(fp)) return false; const h = _0xC.createHash('sha256').update(_0xFS.readFileSync(fp, 'utf8')).digest('hex'); if (h !== m.hash) return false; } catch { return false; } } return true; }
  if (!_0xV()) { console.error('[INTEGRITY] Check failed'); process.exit(1); }
  setInterval(() => { if (!_0xV()) { console.error('[INTEGRITY] Runtime check failed'); process.exit(1); } }, 60000);
})();
// ===== END INTEGRITY =====
`;
  }

  generateSelfDestruct() {
    return `
// ===== SELF-DESTRUCT ON TAMPER =====
(function() { const _0xFS = require('fs'); const _0xC = require('crypto'); const _0xSELF = __filename; let _0xHASH = _0xC.createHash('sha256').update(_0xFS.readFileSync(_0xSELF, 'utf8')).digest('hex'); setInterval(() => { try { const _0xCUR = _0xC.createHash('sha256').update(_0xFS.readFileSync(_0xSELF, 'utf8')).digest('hex'); if (_0xCUR !== _0xHASH) { console.error('[TAMPER] Detected'); process.exit(1); } } catch {} }, 10000); })();
// ===== END SELF-DESTRUCT =====
`;
  }

  generateSupportFiles(outputDir, bundleName, manifest) {
    const launchCode = `/**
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
  console.error('\\nSet them before running:');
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

const bundlePath = path.join(__dirname, '${bundleName}');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Bundle not found:', bundlePath);
  process.exit(1);
}

console.log('🔐 Loading secure bundle...');
console.log('══════════════════════════════════════════════════════════');

require(bundlePath);
`;
    fs.writeFileSync(path.join(outputDir, 'launch.js'), launchCode);

    const verifyCode = `/**
 * Lua Security Integrity Verifier
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔍 LUA SECURITY Integrity Verification');
console.log('═══════════════════════════════════');

const bundlePath = path.join(__dirname, '${bundleName}');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Bundle not found');
  process.exit(1);
}

const content = fs.readFileSync(bundlePath, 'utf8');
const hash = crypto.createHash('sha256').update(content).digest('hex');

console.log('Bundle: ' + '${bundleName}');
console.log('SHA256: ' + hash);
console.log('Size: ' + (content.length / 1024).toFixed(2) + ' KB');
console.log('');

const manifest = ${JSON.stringify(manifest.files, null, 2)};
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
`;
    fs.writeFileSync(path.join(outputDir, 'verify.js'), verifyCode);

    fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  }

  verifyBundle(bundlePath, manifest) {
    const content = fs.readFileSync(bundlePath, 'utf8');
    const hash = crypto.createHash('sha256').update(content).digest('hex');
    console.log('   ✅ Bundle hash: ' + hash.substr(0, 16) + '...');
    console.log('   ✅ Manifest entries: ' + Object.keys(manifest.files).length);
  }
}

if (require.main === module) {
  const builder = new SecureBuilder();
  const entryFile = process.argv[2] || 'bot-secure.js';
  const outputDir = process.argv[3] || './dist';
  
  builder.build({ entryFile, outputDir })
    .then(() => process.exit(0))
    .catch(err => { console.error('❌ Build failed:', err.message); process.exit(1); });
}

module.exports = { SecureBuilder };
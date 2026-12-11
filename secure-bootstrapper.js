/**
 * Lua Security Secure Bootstrapper Generator
 * Creates a heavily obfuscated, self-defending entry point
 */

const { AdvancedObfuscator } = require('./obfuscator');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class SecureBootstrapper {
  constructor() {
    this.obfuscator = new AdvancedObfuscator({
      hexLayers: 5,
      stringEncryption: true,
      controlFlowFlattening: true,
      deadCodeInjection: true,
      antiDebug: true,
      antiTamper: true,
      selfDefending: true,
      virtualization: true,
      opaquePredicates: true
    });
  }

  generateRuntimeProtector() {
    return `
// ===== RUNTIME PROTECTION LAYER =====
(function(_0xRT) {
  const _0xNATIVE = {
    eval: eval,
    Function: Function,
    setTimeout: setTimeout,
    setInterval: setInterval,
    console: console,
    process: process,
    require: require,
    Buffer: Buffer
  };
  
  // Freeze critical globals
  Object.freeze(_0xNATIVE);
  Object.freeze(_0xNATIVE.console);
  Object.freeze(_0xNATIVE.process);
  
  // Anti-prototype pollution
  Object.freeze(Object.prototype);
  Object.freeze(Array.prototype);
  Object.freeze(Function.prototype);
  
  // Detect hooking attempts
  const _0xORIG_REQ = Module.prototype.require;
  Module.prototype.require = function(_0xID) {
    if (_0xID === 'vm' || _0xID === 'inspector' || _0xID === 'v8-profiler') {
      throw new Error('Module access denied');
    }
    return _0xORIG_REQ.apply(this, arguments);
  };
  
  // Stack trace obfuscation
  const _0xORIG_PREPARE = Error.prepareStackTrace;
  Error.prepareStackTrace = function(_, stack) {
    return stack.map(f => ({
      name: f.getFunctionName() || '<anonymous>',
      file: f.getFileName() || '<native>',
      line: f.getLineNumber()
    })).filter(f => !f.file.includes('node_modules'));
  };
  
  // Memory protection
  if (global.gc) {
    setInterval(() => global.gc(), 60000);
  }
  
  // Process hardening
  const _0xSIGNALS = ['SIGINT', 'SIGTERM', 'SIGUSR1', 'SIGUSR2'];
  _0xSIGNALS.forEach(sig => {
    process.on(sig, () => {
      _0xNATIVE.console.log('[SECURE] Graceful shutdown');
      _0xNATIVE.process.exit(0);
    });
  });
  
  // Uncaught exception handler
  process.on('uncaughtException', (err) => {
    _0xNATIVE.console.error('[SECURE] Uncaught:', err.message);
    _0xNATIVE.process.exit(1);
  });
  
  process.on('unhandledRejection', (reason) => {
    _0xNATIVE.console.error('[SECURE] Unhandled rejection:', reason);
    _0xNATIVE.process.exit(1);
  });
  
  _0xRT._0xNATIVE = _0xNATIVE;
})((function() { return this; })());
// ===== END RUNTIME PROTECTION =====
`;
  }

  generateEnvironmentValidator() {
    return `
// ===== ENVIRONMENT VALIDATION =====
(function() {
  const _0xREQUIRED = {
    node: '>=18.0.0',
    platform: ['linux', 'darwin', 'win32'],
    arch: ['x64', 'arm64']
  };
  
  function _0xVER() {
    const v = process.version.slice(1).split('.').map(Number);
    const req = _0xREQUIRED.node.slice(1).split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if (v[i] > req[i]) return true;
      if (v[i] < req[i]) return false;
    }
    return true;
  }
  
  if (!_0xVER()) {
    console.error('[SECURE] Node version mismatch');
    process.exit(1);
  }
  
  if (!_0xREQUIRED.platform.includes(process.platform)) {
    console.error('[SECURE] Unsupported platform');
    process.exit(1);
  }
  
  if (!_0xREQUIRED.arch.includes(process.arch)) {
    console.error('[SECURE] Unsupported architecture');
    process.exit(1);
  }
  
  // Check for required env vars
  const _0xENVS = ['BOT_TOKEN', 'API_BASE', 'API_SECRET'];
  const _0xMISSING = _0xENVS.filter(e => !process.env[e]);
  if (_0xMISSING.length) {
    console.error('[SECURE] Missing env:', _0xMISSING.join(', '));
    process.exit(1);
  }
  
  // Timing check
  const _0xSTART = Date.now();
  setTimeout(() => {
    if (Date.now() - _0xSTART < 100) {
      // Time dilation detected
    }
  }, 1000);
})();
// ===== END ENVIRONMENT VALIDATION =====
`;
  }

  generateIntegrityManifest(files) {
    const manifest = {};
    for (const file of files) {
      if (fs.existsSync(file)) {
        const content = fs.readFileSync(file, 'utf8');
        manifest[path.basename(file)] = crypto.createHash('sha256').update(content).digest('hex');
      }
    }
    return manifest;
  }

  createSecureEntryPoint(mainFile, outputFile, extraFiles = []) {
    console.log('🔨 Building secure bootstrapper...');
    
    // Read main file
    const mainCode = fs.readFileSync(mainFile, 'utf8');
    
    // Generate integrity manifest
    const allFiles = [mainFile, ...extraFiles];
    const manifest = this.generateIntegrityManifest(allFiles);
    
    // Obfuscate main code
    console.log('🔐 Obfuscating main payload...');
    const obfuscatedMain = this.obfuscator.obfuscate(mainCode);
    
    // Build complete payload
    const payload = `
${this.generateRuntimeProtector()}
${this.generateEnvironmentValidator()}

// ===== INTEGRITY MANIFEST =====
const _0xMANIFEST = ${JSON.stringify(manifest)};
function _0xVERIFY_INTEGRITY() {
  const fs = require('fs');
  const crypto = require('crypto');
  const path = require('path');
  for (const [file, hash] of Object.entries(_0xMANIFEST)) {
    try {
      const fp = path.resolve(__dirname, file);
      if (!fs.existsSync(fp)) return false;
      const content = fs.readFileSync(fp, 'utf8');
      const calc = crypto.createHash('sha256').update(content).digest('hex');
      if (calc !== hash) return false;
    } catch { return false; }
  }
  return true;
}
if (!_0xVERIFY_INTEGRITY()) {
  console.error('[SECURE] Integrity check failed');
  process.exit(1);
}
setInterval(_0xVERIFY_INTEGRITY, 60000);

// ===== MAIN PAYLOAD =====
${obfuscatedMain}
`;
    
    // Create final bootstrapper with multi-layer encoding
    console.log('🛡️  Building multi-layer bootstrapper...');
    const finalBootstrapper = this.obfuscator.generateBootstrapper(payload);
    
    // Write output
    fs.writeFileSync(outputFile, finalBootstrapper);
    
    console.log(`✅ Secure bootstrapper created: ${outputFile}`);
    console.log(`📦 Size: ${(finalBootstrapper.length / 1024).toFixed(2)} KB`);
    console.log(`🔑 Encoding layers: 5+`);
    console.log(`🔒 String pool: ${this.obfuscator.stringPool.size} entries`);
    
    return finalBootstrapper;
  }

  createProductionBundle(entryFile, outputDir) {
    const timestamp = Date.now();
    const bundleName = `lua-security-${timestamp}.js`;
    const outputPath = path.join(outputDir, bundleName);
    
    // Ensure output directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Create secure entry point
    this.createSecureEntryPoint(entryFile, outputPath, [
      'kingmor-extras.js',
      'package.json'
    ]);
    
    // Create launcher script
    const launcherPath = path.join(outputDir, 'launch.js');
    const launcherCode = this.generateLauncher(bundleName);
    fs.writeFileSync(launcherPath, launcherCode);
    
    // Create verification script
    const verifyPath = path.join(outputDir, 'verify.js');
    const verifyCode = this.generateVerifier(bundleName, manifest);
    fs.writeFileSync(verifyPath, verifyCode);
    
    console.log(`\n📁 Production bundle created in: ${outputDir}`);
    console.log(`   ${bundleName} - Main secure entry point`);
    console.log(`   launch.js - Launcher with env validation`);
    console.log(`   verify.js - Integrity verification tool`);
    
    return outputPath;
  }

  generateLauncher(bundleName) {
    return `/**
 * Lua Security Production Launcher
 * Validates environment before loading secure bundle
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 LUA SECURITY Secure Launcher v3.0');
console.log('===================================');

// Environment validation
const required = ['BOT_TOKEN', 'API_BASE', 'API_SECRET'];
const missing = required.filter(k => !process.env[k]);

if (missing.length) {
  console.error('❌ Missing required environment variables:');
  missing.forEach(k => console.error(\`   - \${k}\`));
  console.error('\\nSet them before launching:');
  console.error('   export BOT_TOKEN="your_token"');
  console.error('   export API_BASE="https://your-api.com"');
  console.error('   export API_SECRET="your_secret"');
  process.exit(1);
}

console.log('✅ Environment validated');
console.log(\`   Node: \${process.version}\`);
console.log(\`   Platform: \${process.platform} \${process.arch}\`);
console.log(\`   PID: \${process.pid}\`);

// Load secure bundle
const bundlePath = path.join(__dirname, '${bundleName}');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Secure bundle not found:', bundlePath);
  process.exit(1);
}

console.log('🔐 Loading secure bundle...');
console.log('===================================');

require(bundlePath);
`;
  }

  generateVerifier(bundleName, manifest) {
    return `/**
 * Lua Security Integrity Verifier
 * Verifies bundle integrity without executing
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔍 LUA SECURITY Integrity Verification');
console.log('===================================');

const bundlePath = path.join(__dirname, '${bundleName}');

if (!fs.existsSync(bundlePath)) {
  console.error('❌ Bundle not found');
  process.exit(1);
}

const content = fs.readFileSync(bundlePath, 'utf8');
const hash = crypto.createHash('sha256').update(content).digest('hex');

console.log(\`📦 Bundle: \${bundleName}\`);
console.log(\`🔐 SHA256: \${hash}\`);
console.log(\`📏 Size: \${(content.length / 1024).toFixed(2)} KB\`);

// Check manifest files
const manifest = ${JSON.stringify(manifest)};
let allValid = true;

for (const [file, expectedHash] of Object.entries(manifest)) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const fileHash = crypto.createHash('sha256').update(fileContent).digest('hex');
    const valid = fileHash === expectedHash;
    console.log(\`   \${valid ? '✅' : '❌'} \${file}: \${valid ? 'VALID' : 'MODIFIED'}\`);
    if (!valid) allValid = false;
  } else {
    console.log(\`   ⚠️  \${file}: NOT FOUND\`);
  }
}

console.log('===================================');
if (allValid) {
  console.log('✅ All integrity checks passed');
  process.exit(0);
} else {
  console.log('❌ Integrity verification failed');
  process.exit(1);
}
`;
  }
}

// CLI
if (require.main === module) {
  const bootstrapper = new SecureBootstrapper();
  const entryFile = process.argv[2] || 'bot.js';
  const outputDir = process.argv[3] || './dist';
  
  bootstrapper.createProductionBundle(entryFile, outputDir);
}

module.exports = { SecureBootstrapper };
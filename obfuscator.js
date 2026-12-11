/**
 * Lua Security Advanced Obfuscator v3.1 - Non-recursive
 * Heavy obfuscation without stack overflow
 */

const fs = require('fs');
const crypto = require('crypto');

class AdvancedObfuscator {
  constructor(options = {}) {
    this.options = {
      hexLayers: Math.min(options.hexLayers || 2, 2),
      stringEncryption: options.stringEncryption !== false,
      controlFlowFlattening: false, // Disabled to prevent stack overflow
      deadCodeInjection: options.deadCodeInjection !== false,
      antiDebug: options.antiDebug !== false,
      antiTamper: options.antiTamper !== false,
      selfDefending: options.selfDefending !== false,
      virtualization: false, // Disabled to prevent stack overflow
      opaquePredicates: options.opaquePredicates !== false,
      maxStringLength: options.maxStringLength || 1000000,
      ...options
    };
    
    this.stringPool = new Map();
    this.integrityHash = null;
  }

  generateHexKey(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  xorEncrypt(data, key) {
    const buf = Buffer.from(data, 'utf8');
    const keyBuf = Buffer.from(key, 'hex');
    const result = Buffer.alloc(buf.length);
    for (let i = 0; i < buf.length; i++) {
      result[i] = buf[i] ^ keyBuf[i % keyBuf.length];
    }
    return result.toString('hex');
  }

  multiLayerHexEncode(str, layers = 2) {
    let result = Buffer.from(str, 'utf8').toString('hex');
    const keys = [];
    
    for (let i = 0; i < layers; i++) {
      const key = this.generateHexKey(32);
      keys.push(key);
      result = this.xorEncrypt(result, key);
      result = Buffer.from(result, 'utf8').toString('hex');
    }
    
    return { encoded: result, keys };
  }

  encryptString(str) {
    const { encoded, keys } = this.multiLayerHexEncode(str, this.options.hexLayers);
    const idx = this.stringPool.size;
    this.stringPool.set(idx, { encoded, keys });
    return `_0xSTR(0x${idx.toString(16).toUpperCase()})`;
  }

  buildStringDecoder() {
    const poolEntries = Array.from(this.stringPool.entries());
    if (poolEntries.length === 0) return '';
    
    let decoder = 'const _0xSTR=(function(){const _0xPOOL={';
    
    for (const [idx, { encoded, keys }] of poolEntries) {
      decoder += `0x${idx.toString(16).toUpperCase()}:{d:"${encoded}",k:[${keys.map(k => `"${k}"`).join(',')}]} ,`;
    }
    
    decoder += '};function _0xXOR(d,k){const b=Buffer.from(d,"hex"),kb=Buffer.from(k,"hex"),r=Buffer.alloc(b.length);for(let i=0;i<b.length;i++)r[i]=b[i]^kb[i%kb.length];return r.toString("hex")}return function(i){const e=_0xPOOL[i];if(!e)return"";let r=e.d;for(let j=e.k.length-1;j>=0;j--){r=Buffer.from(r,"hex").toString("utf8");r=_0xXOR(r,e.k[j])}return Buffer.from(r,"hex").toString("utf8")}})();';
    
    return decoder;
  }

  generateOpaquePredicate() {
    const predicates = [
      `(()=>{const a=${Date.now()&0xFF},b=${Math.floor(Math.random()*256)};return(a^b)===${(Date.now()&0xFF)^Math.floor(Math.random()*256)}})()`,
      `(()=>{const c=process.hrtime.bigint();return Number(c&1n)===${Number(process.hrtime.bigint()&1n)}})()`,
      `(()=>{const d=Buffer.from('${this.generateHexKey(16)}',"hex");return d[0]===${Buffer.from(this.generateHexKey(16),"hex")[0]}})()`,
      `((e)=>e===e)('${this.generateHexKey(8)}')`
    ];
    return predicates[Math.floor(Math.random() * predicates.length)];
  }

  generateAntiDebug() {
    return `(function(){const a={t:Date.now(),h:process.hrtime.bigint(),c:0};setInterval(()=>{const n=Date.now(),h=process.hrtime.bigint(),d=n-a.t,H=Number(h-a.h)/1e6;if(d>1e4||H>1e4){if(++a.c>3)process.exit(1)}a.t=n;a.h=h},2e3);if(typeof v8debug=="object"||process.execArgv.some(x=>x.includes("inspect")||x.includes("debug")))process.exit(1);try{const s=new Error().stack;if(s&&s.includes("debug"))process.exit(1)}catch{}Object.defineProperty(global,"isDebugging",{get:()=>{a.t=Date.now();return false},configurable:false})})();`;
  }

  generateAntiTamper(sourceCode) {
    const hash = crypto.createHash('sha256').update(sourceCode).digest('hex');
    this.integrityHash = hash;
    return `(function(){const h="${hash}",f=require("fs"),p=require("path"),c=require("crypto");function v(){try{const s=f.readFileSync(p.resolve(__filename),"utf8");if(c.createHash("sha256").update(s).digest("hex")!==h)process.exit(1)}catch{process.exit(1)}}v();setInterval(v,3e4);const o=Module._load;Module._load=function(r){if(r==="vm"||r==="inspector")process.exit(1);return o.apply(this,arguments)}})();`;
  }

  injectDeadCode(code) {
    const lines = code.split('\n');
    const result = [];
    
    for (let i = 0; i < lines.length; i++) {
      result.push(lines[i]);
      if (Math.random() < 0.08 && lines[i].trim() && !lines[i].trim().startsWith('//')) {
        const deadCode = [
          `if(${this.generateOpaquePredicate()}){const _0x${this.randomHex(4)}=${Math.random()};}`,
          `try{${this.generateRandomCode(2)}}catch(_0x${this.randomHex(4)}){}`,
          `(()=>{${this.generateRandomCode(2)}})();`
        ];
        result.push(deadCode[Math.floor(Math.random() * deadCode.length)]);
      }
    }
    
    return result.join('\n');
  }

  randomHex(len) {
    return crypto.randomBytes(len).toString('hex');
  }

  generateRandomCode(lines) {
    const snippets = [
      `const _0x${this.randomHex(4)}=${Math.random()};`,
      `const _0x${this.randomHex(4)}=Buffer.from('${this.randomHex(16)}',"hex");`,
      `Math.${['abs','floor','ceil','round','random'][Math.floor(Math.random()*5)]}(\${Math.random()});`,
      `parseInt('${this.randomHex(4)}',16);`
    ];
    return Array.from({length: lines}, () => snippets[Math.floor(Math.random() * snippets.length)]).join(' ');
  }

  obfuscate(sourceCode) {
    let code = sourceCode;
    
    // Extract and encrypt strings
    if (this.options.stringEncryption) {
      const stringRegex = /(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g;
      let match;
      const strings = [];
      
      while ((match = stringRegex.exec(code)) !== null) {
        const str = match[2];
        if (str.length > 3 && !str.match(/^[\s\n\r\t]*$/) && !str.includes('${')) {
          strings.push({ original: match[0], content: str, index: match.index });
        }
      }
      
      // Limit strings to prevent explosion
      const limitedStrings = strings.slice(0, 150);
      
      for (let i = limitedStrings.length - 1; i >= 0; i--) {
        const { original, content, index } = limitedStrings[i];
        const encrypted = this.encryptString(content);
        code = code.slice(0, index) + encrypted + code.slice(index + original.length);
      }
    }
    
    // Apply dead code injection
    if (this.options.deadCodeInjection) {
      code = this.injectDeadCode(code);
    }
    
    // Build final output
    let output = '';
    
    // String decoder
    if (this.options.stringEncryption && this.stringPool.size > 0) {
      output += this.buildStringDecoder() + '\n';
    }
    
    // Anti-debug
    if (this.options.antiDebug) {
      output += this.generateAntiDebug() + '\n';
    }
    
    // Anti-tamper
    if (this.options.antiTamper) {
      output += this.generateAntiTamper(code) + '\n';
    }
    
    // Main code
    output += `(function(){${code}})();`;
    
    // Self-defending wrapper
    if (this.options.selfDefending) {
      const wrapperKey = this.generateHexKey(32);
      const encoded = this.xorEncrypt(output, wrapperKey);
      output = `(function(){const k="${wrapperKey}",d="${encoded}";const x=(d,k)=>{const b=Buffer.from(d,"hex"),kb=Buffer.from(k,"hex"),r=Buffer.alloc(b.length);for(let i=0;i<b.length;i++)r[i]=b[i]^kb[i%kb.length];return r.toString("utf8")};eval(x(d,k))})();`;
    }
    
    return output;
  }

  generateBootstrapper(payload) {
    // Two-layer encoding for bootstrapper
    const key1 = this.generateHexKey(48);
    let encoded = this.xorEncrypt(payload, key1);
    encoded = Buffer.from(encoded, 'utf8').toString('hex');
    
    const key2 = this.generateHexKey(48);
    encoded = this.xorEncrypt(encoded, key2);
    encoded = Buffer.from(encoded, 'utf8').toString('hex');
    
    return `(function(){const k1="${key1}",k2="${key2}";let p="${encoded}";const x=(d,k)=>{const b=Buffer.from(d,"hex"),kb=Buffer.from(k,"hex"),r=Buffer.alloc(b.length);for(let i=0;i<b.length;i++)r[i]=b[i]^kb[i%kb.length];return r.toString("utf8")};p=Buffer.from(p,"hex").toString("utf8");p=x(p,k2);p=Buffer.from(p,"hex").toString("utf8");p=x(p,k1);if(!process||!process.version)throw Error("Invalid");eval(p)})();`;
  }

  createBootstrapper(mainFile, outputFile) {
    const mainCode = fs.readFileSync(mainFile, 'utf8');
    const obfuscated = this.obfuscate(mainCode);
    const bootstrapper = this.generateBootstrapper(obfuscated);
    fs.writeFileSync(outputFile, bootstrapper);
    console.log(`✅ Bootstrapper: ${outputFile}`);
    console.log(`📊 Strings: ${this.stringPool.size} | Hash: ${this.integrityHash?.substr(0,16)}...`);
    return bootstrapper;
  }
}

module.exports = { AdvancedObfuscator };
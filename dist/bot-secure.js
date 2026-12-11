/**
 * Lua Security Bot - Security Hardened Edition
 * Integrated runtime protection, anti-tamper, and secure communications
 */

// ===== SECURITY INITIALIZATION (MUST BE FIRST) =====
(function _0xSECURE_INIT() {
  'use strict';
  
  // Freeze critical objects early
  const _0xFREEZE = [Object, Array, Function, Error, Map, Set, WeakMap, WeakSet, Promise, Proxy, Reflect];
  _0xFREEZE.forEach(c => { try { Object.freeze(c.prototype); } catch {} });
  
  // Native references
  const _0xNATIVE = {
    eval: eval,
    Function: Function,
    setTimeout: setTimeout,
    setInterval: setInterval,
    clearTimeout: clearTimeout,
    clearInterval: clearInterval,
    console: console,
    process: process,
    require: require,
    Buffer: Buffer,
    JSON: JSON,
    Math: Math,
    Date: Date,
    Error: Error,
    TypeError: TypeError,
    ReferenceError: ReferenceError,
    SyntaxError: SyntaxError,
    RangeError: RangeError,
    crypto: require('crypto'),
    fs: require('fs'),
    path: require('path'),
    os: require('os')
  };
  
  // Anti-debug timing
  const _0xTIMING = { _0xS: Date.now(), _0xH: process.hrtime.bigint(), _0xC: 0 };
  function _0xTIMING_CHECK() {
    const _0xN = Date.now();
    const _0xH = process.hrtime.bigint();
    const _0xD = _0xN - _0xTIMING._0xS;
    const _0xHD = Number(_0xH - _0xTIMING._0xH) / 1e6;
    if (_0xD > 5000 || _0xHD > 5000) {
      _0xTIMING._0xC++;
      if (_0xTIMING._0xC > 2) _0xNATIVE.process.exit(1);
    }
    _0xTIMING._0xS = _0xN;
    _0xTIMING._0xH = _0xH;
  }
  _0xNATIVE.setInterval(_0xTIMING_CHECK, 3000);
  
  // Debugger detection
  if (typeof v8debug === 'object' || _0xNATIVE.process.execArgv.some(a => a.includes('inspect') || a.includes('debug'))) {
    _0xNATIVE.process.exit(1);
  }
  
  // Module protection
  const _0xMODULE = require('module');
  const _0xORIG_LOAD = _0xMODULE._load;
  const _0xBLOCKED = ['vm', 'inspector', 'v8-profiler', '0x', 'repl'];
  _0xMODULE._load = function(_0xREQ, _0xPARENT, _0xIS_MAIN) {
    if (_0xBLOCKED.some(b => _0xREQ.includes(b))) {
      throw new Error('Module access denied: ' + _0xREQ);
    }
    return _0xORIG_LOAD.apply(this, arguments);
  };
  
  // Stack trace sanitization
  const _0xORIG_STACK = Error.prepareStackTrace;
  Error.prepareStackTrace = function(_, stack) {
    return stack
      .map(f => ({
        n: f.getFunctionName() || '<a>',
        f: f.getFileName() || '<n>',
        l: f.getLineNumber()
      }))
      .filter(f => !f.f.includes('node_modules') && !f.f.includes('internal/'));
  };
  
  // Global pollution prevention
  const _0xPROPS = ['isDebugging', 'debug', 'inspect', 'v8debug'];
  _0xPROPS.forEach(p => {
    try {
      Object.defineProperty(global, p, {
        get: () => false,
        set: () => {},
        configurable: false,
        enumerable: false
      });
    } catch {}
  });
  
  // Process hardening
  ['SIGINT', 'SIGTERM', 'SIGUSR1', 'SIGUSR2', 'SIGHUP'].forEach(sig => {
    _0xNATIVE.process.on(sig, () => {
      _0xNATIVE.console.log('[SECURE] Shutdown signal:', sig);
      _0xNATIVE.process.exit(0);
    });
  });
  
  _0xNATIVE.process.on('uncaughtException', err => {
    _0xNATIVE.console.error('[SECURE] Fatal:', err.message);
    _0xNATIVE.process.exit(1);
  });
  
  _0xNATIVE.process.on('unhandledRejection', reason => {
    _0xNATIVE.console.error('[SECURE] Unhandled:', reason);
    _0xNATIVE.process.exit(1);
  });
  
  // Memory management
  if (global.gc) _0xNATIVE.setInterval(() => global.gc(), 120000);
  
  // Export natives for internal use
  global._0xNATIVE = _0xNATIVE;
  global._0xSECURE_INIT = true;
})();

// ===== MAIN BOT CODE =====
(function() {
  'use strict';
  
  const _0xN = global._0xNATIVE;
  const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, AttachmentBuilder, ChannelType, ActivityType } = _0xN.require("discord.js");
  const fs = _0xN.require("fs");
  const path = _0xN.require("path");
  const axios = _0xN.require("axios");
  
  // ===== SECURE CONFIG LOADING =====
  function _0xLOAD_ENV() {
    const _0xREQUIRED = ['BOT_TOKEN', 'API_BASE', 'API_SECRET'];
    const _0xMISSING = _0xREQUIRED.filter(k => !_0xN.process.env[k]);
    if (_0xMISSING.length) {
      _0xN.console.error('[SECURE] Missing env:', _0xMISSING.join(', '));
      _0xN.process.exit(1);
    }
    
    const _0xTOKENS = [];
    for (let i = 1; i <= 4; i++) {
      const _0xTOKEN = _0xN.process.env[`BOT_TOKEN${i === 1 ? '' : '_' + i}`];
      const _0xCLIENT = _0xN.process.env[`DISCORD_CLIENT_ID${i === 1 ? '' : '_' + i}`] || _0xN.process.env.DISCORD_CLIENT_ID || "";
      if (_0xTOKEN) _0xTOKENS.push({ id: String(i), name: `Bot-${i}`, token: _0xTOKEN, clientId: _0xCLIENT });
    }
    
    if (_0xTOKENS.length === 0) {
      _0xN.console.error('[SECURE] No bot tokens configured');
      _0xN.process.exit(1);
    }
    
    return {
      bots: _0xTOKENS,
      apiBase: _0xN.process.env.API_BASE.replace(/\/+$/, ''),
      apiSecret: _0xN.process.env.API_SECRET,
      ownerIds: new Set(String(_0xN.process.env.OWNER_IDS || _0xN.process.env.OWNER_ID || "1207803375807373415").split(",").map(id => id.trim()).filter(Boolean)),
      supportGuild: _0xN.process.env.REQUIRED_GUILD_ID || "1523551973280841778",
      supportInvite: _0xN.process.env.REQUIRED_GUILD_INVITE || "https://discord.gg/P9wC9crXxU"
    };
  }
  
  const _0xCFG = _0xLOAD_ENV();
  
  function _0xIS_OWNER(id) { return _0xCFG.ownerIds.has(String(id)); }
  
  // ===== SECURE DATA STORE =====
  const _0xHEADERS = { "x-api-secret": _0xCFG.apiSecret };
  const _0xCACHE = { keys: [], botconfig: {}, blacklist: [], premium: {}, hwid_cooldowns: {}, cookies: [] };
  let _0xWRITE_CHAIN = Promise.resolve();
  let _0xHYDRATED = false;
  let _0xINTEGRITY_HASH = null;
  
  async function _0xPULL_STORE(name) {
    const _0xRES = await axios.get(`${_0xCFG.apiBase}/api/internal/store/${name}`, { headers: _0xHEADERS, timeout: 20000 });
    return _0xRES.data;
  }
  
  async function _0xPUSH_STORE(name, data) {
    await axios.post(`${_0xCFG.apiBase}/api/internal/store/${name}`, { data }, { headers: { ..._0xHEADERS, "Content-Type": "application/json" }, timeout: 20000 });
  }
  
  function _0xQUEUE_PUSH(name, data) {
    if (!_0xHYDRATED) {
      _0xN.console.warn(`⚠️ Skip persist ${name}: not hydrated`);
      return Promise.resolve(false);
    }
    const _0xSNAP = _0xN.JSON.parse(_0xN.JSON.stringify(data));
    const _0xWRITE = _0xWRITE_CHAIN.then(() => _0xPUSH_STORE(name, _0xSNAP));
    _0xWRITE_CHAIN = _0xWRITE.catch(err => _0xN.console.error(`❌ Persist ${name}:`, err.response?.data || err.message));
    return _0xWRITE.then(() => true, () => false);
  }
  
  // ===== KEY MANAGEMENT =====
  function _0xREAD_KEYS() { return Array.isArray(_0xCACHE.keys) ? _0xCACHE.keys : []; }
  
  function _0xWRITE_KEYS(data) {
    const _0xPREV = _0xCACHE.keys;
    const _0xKEYS = Array.isArray(data) ? data.map(k => ({
      ...k,
      key: String(k.key || "").toLowerCase().trim(),
      scriptId: k.scriptId != null ? String(k.scriptId) : k.scriptId,
      userId: k.userId != null ? String(k.userId) : k.userId,
    })) : [];
    _0xCACHE.keys = _0xKEYS;
    return _0xQUEUE_PUSH("keys", _0xKEYS).then(saved => {
      if (!saved && _0xCACHE.keys === _0xKEYS) _0xCACHE.keys = _0xPREV;
      return saved;
    });
  }
  
  async function _0xPERSIST_KEYS(data) {
    if (!(await _0xWRITE_KEYS(data))) throw new Error("Key save failed");
  }
  
  function _0xGEN_KEY() {
    const _0xCHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
    return Array.from({ length: 40 }, () => _0xCHARS[_0xN.Math.floor(_0xN.Math.random() * _0xCHARS.length)]).join("");
  }
  
  // ===== CONFIG MANAGEMENT =====
  function _0xREAD_CONFIG() { return _0xCACHE.botconfig && typeof _0xCACHE.botconfig === "object" ? _0xCACHE.botconfig : {}; }
  
  function _0xWRITE_CONFIG(data) {
    const _0xPREV = _0xCACHE.botconfig;
    const _0xCFG_OBJ = data && typeof data === "object" ? data : {};
    _0xCACHE.botconfig = _0xCFG_OBJ;
    return _0xQUEUE_PUSH("botconfig", _0xCFG_OBJ).then(saved => {
      if (!saved && _0xCACHE.botconfig === _0xCFG_OBJ) _0xCACHE.botconfig = _0xPREV;
      return saved;
    });
  }
  
  // ===== BLACKLIST =====
  function _0xREAD_BLACKLIST() { return Array.isArray(_0xCACHE.blacklist) ? _0xCACHE.blacklist : []; }
  function _0xWRITE_BLACKLIST(data) { _0xCACHE.blacklist = Array.isArray(data) ? data : []; return _0xQUEUE_PUSH("blacklist", _0xCACHE.blacklist); }
  
  function _0xIS_BLACKLISTED(userId, scriptId = null) {
    return _0xREAD_BLACKLIST().some(b => {
      if (b.type === "role") return false;
      if (String(b.userId) !== String(userId)) return false;
      if (!b.scriptId) return true;
      return scriptId && String(b.scriptId) === String(scriptId);
    });
  }
  
  function _0xIS_ROLE_BLACKLISTED(roleId, scriptId = null) {
    return _0xREAD_BLACKLIST().some(b => {
      if (b.type !== "role") return false;
      if (String(b.roleId) !== String(roleId)) return false;
      if (!b.scriptId) return true;
      return scriptId && String(b.scriptId) === String(scriptId);
    });
  }
  
  async function _0xCHECK_BLACKLIST(interaction, scriptId = null) {
    if (_0xIS_BLACKLISTED(interaction.user.id, scriptId)) return "user";
    if (!interaction.guild) return null;
    const _0xHAS_ROLE_BL = _0xREAD_BLACKLIST().some(b => b.type === "role" && (!b.scriptId || (scriptId && String(b.scriptId) === String(scriptId))));
    if (!_0xHAS_ROLE_BL) return null;
    try {
      const _0xMEMBER = interaction.member || await interaction.guild.members.fetch(interaction.user.id);
      for (const _0xRID of _0xMEMBER.roles.cache.keys()) {
        if (_0xIS_ROLE_BLACKLISTED(_0xRID, scriptId)) return _0xRID;
      }
    } catch {}
    return null;
  }
  
  // ===== PREMIUM =====
  function _0xREAD_PREMIUM() { return _0xCACHE.premium && typeof _0xCACHE.premium === "object" ? _0xCACHE.premium : {}; }
  function _0xWRITE_PREMIUM(data) { _0xCACHE.premium = data && typeof data === "object" ? data : {}; return _0xQUEUE_PUSH("premium", _0xCACHE.premium); }
  
  function _0xIS_PREMIUM_LOCAL(userId) {
    const _0xP = _0xREAD_PREMIUM();
    const _0xE = _0xP[String(userId)];
    if (!_0xE) return false;
    if (_0xE.expiry && new _0xN.Date(_0xE.expiry) < new _0xN.Date()) return false;
    return true;
  }
  
  function _0xIS_ULTRA_LOCAL(userId) {
    const _0xP = _0xREAD_PREMIUM();
    const _0xE = _0xP[String(userId)];
    if (!_0xE) return false;
    if (_0xE.expiry && new _0xN.Date(_0xE.expiry) < new _0xN.Date()) return false;
    return String(_0xE.plan || "").toLowerCase() === "ultra";
  }
  
  async function _0xCHECK_PREMIUM(userId) {
    try {
      const _0xRES = await axios.get(`${_0xCFG.apiBase}/api/premium/status`, { headers: _0xHEADERS, params: { userId }, timeout: 8000 });
      return _0xRES.data.premium === true;
    } catch { return _0xIS_PREMIUM_LOCAL(userId); }
  }
  
  async function _0xCHECK_ULTRA(userId) {
    try {
      const _0xRES = await axios.get(`${_0xCFG.apiBase}/api/premium/status`, { headers: _0xHEADERS, params: { userId }, timeout: 8000 });
      return _0xRES.data.ultra === true || _0xRES.data.plan === "ultra";
    } catch { return _0xIS_ULTRA_LOCAL(userId); }
  }
  
  // ===== PERMISSIONS =====
  function _0xHAS_PERM(member, guildId) {
    if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;
    const _0xCFG_G = _0xREAD_CONFIG()[guildId];
    const _0xROLE = _0xCFG_G?.whitelistRole;
    return _0xROLE ? member.roles.cache.has(_0xROLE) : false;
  }
  
  function _0xCAN_WHITELIST(member, guildId) {
    if (!member) return false;
    if (member.permissions?.has(PermissionFlagsBits.Administrator)) return true;
    const _0xROLE = _0xREAD_CONFIG()[guildId]?.whitelistManagerRole;
    return Boolean(_0xROLE && member.roles?.cache?.has(String(_0xROLE)));
  }
  
  // ===== SCRIPT FETCHING =====
  const _0xSCRIPT_CACHE = new Map();
  const _0xCACHE_TTL = 30000;
  
  async function _0xFETCH_SCRIPT(scriptId) {
    try {
      const _0xRES = await axios.get(`${_0xCFG.apiBase}/api/scripts/internal/${scriptId}`, { headers: _0xHEADERS, timeout: 8000 });
      return _0xRES.data || null;
    } catch (err) {
      _0xN.console.error(`❌ fetchScript(${scriptId}):`, err.response?.data || err.message);
      return null;
    }
  }
  
  async function _0xGET_SCRIPTS(ownerId, bypass = false) {
    const _0xKEY = `scripts_${ownerId}`;
    const _0xCACHED = _0xSCRIPT_CACHE.get(_0xKEY);
    if (!bypass && _0xCACHED && (_0xN.Date.now() - _0xCACHED.ts) < _0xCACHE_TTL) return _0xCACHED.data;
    try {
      const _0xRES = await axios.get(`${_0xCFG.apiBase}/api/scripts/internal`, { headers: _0xHEADERS, params: { ownerId }, timeout: 8000 });
      const _0xDATA = _0xRES.data || [];
      _0xSCRIPT_CACHE.set(_0xKEY, { data: _0xDATA, ts: _0xN.Date.now() });
      return _0xDATA;
    } catch (err) {
      _0xN.console.error(`❌ getScripts(${ownerId}):`, err.response?.data || err.message);
      return _0xCACHED?.data || [];
    }
  }
  
  // ===== PANEL HELPERS =====
  function _0xFIND_PANEL(scriptId, guildId = null) {
    const _0xCFG_ALL = _0xREAD_CONFIG();
    for (const _0xGID of Object.keys(_0xCFG_ALL)) {
      if (guildId && String(_0xGID) !== String(guildId)) continue;
      const _0xG = _0xCFG_ALL[_0xGID];
      if (!_0xG) continue;
      if (_0xG.panels && _0xG.panels[scriptId]) {
        const _0xP = _0xG.panels[scriptId];
        return { guildId: _0xGID, scriptId, channelId: _0xP.channelId, ownerId: _0xP.ownerId || null };
      }
      if (_0xG.panelScriptId === scriptId && _0xG.panelChannelId) {
        return { guildId: _0xGID, scriptId, channelId: _0xG.panelChannelId, ownerId: _0xG.panelOwnerId || null };
      }
    }
    return null;
  }
  
  async function _0xSAVE_PANEL(guildId, scriptId, channelId, ownerId) {
    const _0xPREV = _0xREAD_CONFIG();
    const _0xCFG_NEW = _0xN.JSON.parse(_0xN.JSON.stringify(_0xPREV));
    if (!_0xCFG_NEW[guildId]) _0xCFG_NEW[guildId] = {};
    if (!_0xCFG_NEW[guildId].panels) _0xCFG_NEW[guildId].panels = {};
    _0xCFG_NEW[guildId].panels[scriptId] = { channelId: String(channelId), ownerId: String(ownerId), updatedAt: new _0xN.Date().toISOString() };
    _0xCFG_NEW[guildId].panelScriptId = String(scriptId);
    _0xCFG_NEW[guildId].panelChannelId = String(channelId);
    _0xCFG_NEW[guildId].panelOwnerId = String(ownerId);
    const _0xOK = await _0xWRITE_CONFIG(_0xCFG_NEW);
    if (!_0xOK) throw new Error("Panel save failed");
  }
  
  // ===== MULTI-BOT CLIENTS =====
  const _0xCLIENTS = [];
  
  async function _0xSTART_BOTS() {
    for (const _0xBOT of _0xCFG.bots) {
      const _0xCLIENT = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
      
      _0xCLIENT.once('ready', async () => {
        _0xN.console.log(`✅ [${_0xCLIENT.user.tag}] Ready - ${_0xCLIENT.guilds.cache.size} guilds`);
        await _0xREGISTER_COMMANDS(_0xCLIENT, _0xBOT);
        await _0xUPDATE_GUILDS(_0xCLIENT, _0xBOT);
      });
      
      _0xCLIENT.on('interactionCreate', async (interaction) => {
        await _0xHANDLE_INTERACTION(interaction, _0xCLIENT, _0xBOT);
      });
      
      _0xCLIENT.on('error', err => _0xN.console.error(`❌ [${_0xBOT.name}] Error:`, err.message));
      
      try {
        await _0xCLIENT.login(_0xBOT.token);
        _0xCLIENTS.push({ client: _0xCLIENT, config: _0xBOT });
      } catch (err) {
        _0xN.console.error(`❌ [${_0xBOT.name}] Login failed:`, err.message);
      }
    }
  }
  
  async function _0xREGISTER_COMMANDS(client, bot) {
    const _0xCMDS = [
      new SlashCommandBuilder().setName("whitelist").setDescription("Whitelist user/role for script access").addUserOption(o => o.setName("user").setDescription("User to whitelist")).addRoleOption(o => o.setName("role").setDescription("Role to whitelist")).addIntegerOption(o => o.setName("days").setDescription("Days (0=lifetime)").setRequired(true).setMinValue(0)).toJSON(),
      new SlashCommandBuilder().setName("setpanel").setDescription("Set up script access panel").addStringOption(o => o.setName("script").setDescription("Script ID").setRequired(true)).addChannelOption(o => o.setName("channel").setDescription("Panel channel").setRequired(true)).toJSON(),
      new SlashCommandBuilder().setName("blacklist").setDescription("Blacklist user/role from script").addUserOption(o => o.setName("user").setDescription("User")).addRoleOption(o => o.setName("role").setDescription("Role")).addStringOption(o => o.setName("script").setDescription("Script ID")).toJSON(),
      new SlashCommandBuilder().setName("premium").setDescription("Check premium status").addUserOption(o => o.setName("user").setDescription("User")).toJSON(),
      new SlashCommandBuilder().setName("myscripts").setDescription("List your scripts").toJSON(),
      new SlashCommandBuilder().setName("generateapikey").setDescription("[OWNER] Generate premium API key").addStringOption(o => o.setName("plan").setDescription("Plan").setRequired(true).addChoices({name:"Premium",value:"premium"},{name:"Ultra",value:"ultra"})).addStringOption(o => o.setName("duration").setDescription("Duration").setRequired(true)).addIntegerOption(o => o.setName("amount").setDescription("Amount").setMinValue(1).setMaxValue(20)).setDefaultMemberPermissions(0).toJSON(),
      new SlashCommandBuilder().setName("keypremium").setDescription("[OWNER] Create premium key").addStringOption(o => o.setName("duration").setDescription("Duration").setRequired(true)).addIntegerOption(o => o.setName("amount").setDescription("Amount").setMinValue(1).setMaxValue(20)).setDefaultMemberPermissions(0).toJSON(),
    ];
    
    const _0xREST = new REST({ version: '10' }).setToken(bot.token);
    try {
      await _0xREST.put(Routes.applicationCommands(bot.clientId), { body: _0xCMDS });
      _0xN.console.log(`✅ [${bot.name}] Commands registered`);
    } catch (err) {
      _0xN.console.error(`❌ [${bot.name}] Command reg failed:`, err.message);
    }
  }
  
  async function _0xUPDATE_GUILDS(client, bot) {
    try {
      const _0xGUILDS = client.guilds.cache.map(g => ({ id: g.id, name: g.name, icon: g.icon, memberCount: g.memberCount }));
      await axios.post(`${_0xCFG.apiBase}/api/admin/guilds/update`, { guilds: _0xGUILDS, botId: bot.id, botName: client.user.tag, clientId: bot.clientId, avatar: client.user.displayAvatarURL({ extension: "png", size: 128 }) }, { headers: _0xHEADERS, timeout: 8000 });
      _0xN.console.log(`✅ [${bot.name}] Guilds synced: ${_0xGUILDS.length}`);
    } catch (err) {
      _0xN.console.error(`❌ Guild sync failed:`, err.message);
    }
  }
  
  async function _0xHANDLE_INTERACTION(interaction, client, bot) {
    if (!interaction.isChatInputCommand() && !interaction.isStringSelectMenu()) return;
    
    // Support server check
    if (_0xCFG.supportGuild && interaction.user) {
      const _0xIN_SUPPORT = await (async () => {
        const _0xG = client.guilds.cache.get(_0xCFG.supportGuild);
        if (!_0xG) return true;
        return Boolean(_0xG.members.cache.get(interaction.user.id) || await _0xG.members.fetch(interaction.user.id).catch(() => null));
      })();
      if (!_0xIN_SUPPORT) {
        return interaction.reply({ content: `❌ Join our server first: ${_0xCFG.supportInvite}`, ephemeral: true }).catch(() => {});
      }
    }
    
    // Owner-only commands
    const _0xOWNER_CMDS = ["generateapikey", "keypremium", "disableserver", "enableserver", "sources", "premiumwhitelist", "turnbotoff", "turnboton"];
    if (_0xOWNER_CMDS.includes(interaction.commandName) && !_0xIS_OWNER(interaction.user.id)) {
      return interaction.reply({ content: "❌ Owner only", ephemeral: true }).catch(() => {});
    }
    
    // Bot disabled check
    if (interaction.guild && _0xREAD_CONFIG()[interaction.guildId]?.disabledBots?.includes(bot.clientId)) {
      return interaction.reply({ content: "❌ Bot disabled in this server", ephemeral: true }).catch(() => {});
    }
    
    try {
      switch (interaction.commandName) {
        case "whitelist": await _0xCMD_WHITELIST(interaction, client); break;
        case "setpanel": await _0xCMD_SETPANEL(interaction, client); break;
        case "blacklist": await _0xCMD_BLACKLIST(interaction, client); break;
        case "premium": await _0xCMD_PREMIUM(interaction); break;
        case "myscripts": await _0xCMD_MYSCRIPTS(interaction); break;
        case "generateapikey": await _0xCMD_GEN_APIKEY(interaction); break;
        case "keypremium": await _0xCMD_KEYPREMIUM(interaction); break;
      }
    } catch (err) {
      _0xN.console.error("Interaction error:", err);
      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: "❌ Error occurred", ephemeral: true }).catch(() => {});
      }
    }
    
    if (interaction.isStringSelectMenu()) {
      await _0xHANDLE_SELECT(interaction, client);
    }
  }
  
  async function _0xCMD_WHITELIST(interaction, client) {
    if (!_0xCAN_WHITELIST(interaction.member, interaction.guildId)) {
      return interaction.reply({ content: "❌ No permission", ephemeral: true }).catch(() => {});
    }
    
    await interaction.deferReply({ ephemeral: true }).catch(() => {});
    
    const _0xUSER = interaction.options.getUser("user");
    const _0xROLE = interaction.options.getRole("role");
    const _0xDAYS = interaction.options.getInteger("days");
    
    if (!_0xUSER && !_0xROLE) {
      return interaction.editReply({ content: "❌ Select user or role" }).catch(() => {});
    }
    
    const _0xSCRIPTS = await _0xGET_SCRIPTS(interaction.user.id);
    if (_0xSCRIPTS.length === 0) {
      return interaction.editReply({ content: "❌ No scripts found" }).catch(() => {});
    }
    
    if (_0xSCRIPTS.length === 1) {
      await _0xDO_WHITELIST(interaction, _0xSCRIPTS[0].id, _0xUSER ? "user" : "role", _0xUSER?.id || _0xROLE.id, _0xDAYS);
    } else {
      const _0xSELECT = new StringSelectMenuBuilder()
        .setCustomId(`wl_pick:${_0xUSER ? "u" : "r"}:${_0xUSER?.id || _0xROLE.id}:${_0xDAYS}`)
        .setPlaceholder("Select script")
        .addOptions(_0xSCRIPTS.slice(0, 25).map(s => new StringSelectMenuOptionBuilder().setLabel(s.name.length > 50 ? s.name.slice(0, 47) + "..." : s.name).setValue(s.id)));
      
      await interaction.editReply({ content: "Select script:", components: [new ActionRowBuilder().addComponents(_0xSELECT)] }).catch(() => {});
    }
  }
  
  async function _0xDO_WHITELIST(interaction, scriptId, targetType, targetId, days) {
    const _0xSCRIPT = await _0xFETCH_SCRIPT(scriptId);
    if (!_0xSCRIPT) return interaction.editReply({ content: "❌ Script not found" }).catch(() => {});
    
    const _0xPANEL = _0xFIND_PANEL(scriptId, interaction.guildId);
    if (!_0xPANEL || !_0xPANEL.channelId) {
      return interaction.editReply({ content: "❌ No panel for this script" }).catch(() => {});
    }
    
    if (targetType === "user" && _0xIS_BLACKLISTED(targetId, scriptId)) {
      return interaction.editReply({ content: "❌ User blacklisted" }).catch(() => {});
    }
    if (targetType === "role" && _0xIS_ROLE_BLACKLISTED(targetId, scriptId)) {
      return interaction.editReply({ content: "❌ Role blacklisted" }).catch(() => {});
    }
    
    const _0xKEYS = _0xREAD_KEYS();
    const _0xEXPIRY = days === 0 ? null : new _0xN.Date(_0xN.Date.now() + days * 86400000).toISOString();
    const _0xBUYER_ROLE = _0xREAD_CONFIG()[interaction.guildId]?.buyerRoles?.[scriptId] || _0xREAD_CONFIG()[interaction.guildId]?.buyerRole || null;
    
    const _0xHAS_ACTIVE = (uid) => _0xKEYS.find(k => String(k.userId) === String(uid) && k.scriptId === scriptId && !(k.expiry && new _0xN.Date(k.expiry) < new _0xN.Date()));
    
    if (targetType === "user") {
      if (_0xHAS_ACTIVE(targetId)) return interaction.editReply({ content: `❌ <@${targetId}> already has access` }).catch(() => {});
      
      let _0xUSERNAME = null;
      try { _0xUSERNAME = (await client.users.fetch(targetId)).username; } catch {}
      
      _0xKEYS.push({ key: _0xGEN_KEY(), hwid: null, userId: String(targetId), username: _0xUSERNAME, scriptId, redeemedAt: new _0xN.Date().toISOString(), expiry: _0xEXPIRY, createdAt: new _0xN.Date().toISOString(), createdBy: interaction.user.id });
      await _0xPERSIST_KEYS(_0xKEYS);
      
      if (_0xBUYER_ROLE) {
        try { const _0xM = await interaction.guild.members.fetch(targetId); await _0xM.roles.add(_0xBUYER_ROLE); } catch {}
      }
      
      const _0xMSG = `<@${targetId}>\nWhitelisted for **${_0xSCRIPT.name}**!\nAccess: <#${_0xPANEL.channelId}>`;
      await _0xPOST_MSG(interaction, _0xMSG);
      return interaction.editReply({ content: "✅ Done" }).catch(() => {});
    }
    
    // Role whitelist
    let _0xROLE_OBJ;
    try { _0xROLE_OBJ = await interaction.guild.roles.fetch(targetId); } catch { return interaction.editReply({ content: "❌ Role not found" }).catch(() => {}); }
    if (!_0xROLE_OBJ) return interaction.editReply({ content: "❌ Role not found" }).catch(() => {});
    
    await interaction.guild.members.fetch();
    const _0xMEMBERS = _0xROLE_OBJ.members.filter(m => !m.user.bot);
    let _0xADDED = 0, _0xSKIPPED = 0;
    
    for (const [, _0xM] of _0xMEMBERS) {
      if (_0xIS_BLACKLISTED(_0xM.id, scriptId)) continue;
      if (_0xHAS_ACTIVE(_0xM.id)) { _0xSKIPPED++; continue; }
      _0xKEYS.push({ key: _0xGEN_KEY(), hwid: null, userId: String(_0xM.id), username: _0xM.user.username, scriptId, redeemedAt: new _0xN.Date().toISOString(), expiry: _0xEXPIRY, createdAt: new _0xN.Date().toISOString(), createdBy: interaction.user.id });
      _0xADDED++;
      if (_0xBUYER_ROLE) { try { await _0xM.roles.add(_0xBUYER_ROLE); } catch {} }
    }
    
    await _0xPERSIST_KEYS(_0xKEYS);
    
    const _0xMSG = `<@&${targetId}>\nWhitelisted for **${_0xSCRIPT.name}** (${_0xADDED} added, ${_0xSKIPPED} skipped)\nAccess: <#${_0xPANEL.channelId}>`;
    await _0xPOST_MSG(interaction, _0xMSG);
    return interaction.editReply({ content: "✅ Done" }).catch(() => {});
  }
  
  async function _0xPOST_MSG(interaction, msg) {
    let _0xCH = interaction.channel;
    const _0xCFG_CH = _0xREAD_CONFIG()[interaction.guildId]?.whitelistChannelId;
    if (_0xCFG_CH) { try { _0xCH = await interaction.guild.channels.fetch(_0xCFG_CH); } catch {} }
    if (_0xCH && _0xCH.isTextBased()) { try { await _0xCH.send({ content: msg }); return true; } catch {} }
    return false;
  }
  
  async function _0xHANDLE_SELECT(interaction, client) {
    if (!interaction.customId.startsWith("wl_pick:")) return;
    await interaction.deferUpdate().catch(() => {});
    if (!_0xCAN_WHITELIST(interaction.member, interaction.guildId)) return interaction.editReply({ content: "❌ No permission", components: [] }).catch(() => {});
    
    const [, _0xTYPE, _0xTID, _0xDAYS] = interaction.customId.split(":");
    await _0xDO_WHITELIST(interaction, interaction.values[0], _0xTYPE === "u" ? "user" : "role", _0xTID, parseInt(_0xDAYS));
  }
  
  async function _0xCMD_SETPANEL(interaction, client) {
    if (!_0xHAS_PERM(interaction.member, interaction.guildId)) return interaction.reply({ content: "❌ No permission", ephemeral: true }).catch(() => {});
    
    const _0xSCRIPT_ID = interaction.options.getString("script");
    const _0xCHANNEL = interaction.options.getChannel("channel");
    
    const _0xSCRIPT = await _0xFETCH_SCRIPT(_0xSCRIPT_ID);
    if (!_0xSCRIPT) return interaction.reply({ content: "❌ Script not found", ephemeral: true }).catch(() => {});
    if (String(_0xSCRIPT.ownerId) !== String(interaction.user.id)) return interaction.reply({ content: "❌ Not your script", ephemeral: true }).catch(() => {});
    
    await _0xSAVE_PANEL(interaction.guildId, _0xSCRIPT_ID, _0xCHANNEL.id, interaction.user.id);
    
    const _0xEMBED = new EmbedBuilder().setTitle(`📜 ${_0xSCRIPT.name}`).setDescription("Press the button below to get your loader.").setColor(0x5865F2);
    const _0xROW = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`get_script:${_0xSCRIPT_ID}`).setLabel("Get Script").setStyle(ButtonStyle.Primary).setEmoji("📥"));
    
    await _0xCHANNEL.send({ embeds: [_0xEMBED], components: [_0xROW] });
    await interaction.reply({ content: `✅ Panel set in <#${_0xCHANNEL.id}>`, ephemeral: true }).catch(() => {});
  }
  
  async function _0xCMD_BLACKLIST(interaction, client) {
    if (!_0xHAS_PERM(interaction.member, interaction.guildId)) return interaction.reply({ content: "❌ No permission", ephemeral: true }).catch(() => {});
    
    const _0xUSER = interaction.options.getUser("user");
    const _0xROLE = interaction.options.getRole("role");
    const _0xSCRIPT_ID = interaction.options.getString("script");
    
    if (!_0xUSER && !_0xROLE) return interaction.reply({ content: "❌ Select user or role", ephemeral: true }).catch(() => {});
    
    const _0xBL = _0xREAD_BLACKLIST();
    const _0xENTRY = { type: _0xUSER ? "user" : "role", scriptId: _0xSCRIPT_ID || null, createdAt: new _0xN.Date().toISOString(), createdBy: interaction.user.id };
    if (_0xUSER) _0xENTRY.userId = _0xUSER.id; else _0xENTRY.roleId = _0xROLE.id;
    
    _0xBL.push(_0xENTRY);
    await _0xWRITE_BLACKLIST(_0xBL);
    
    if (_0xSCRIPT_ID && _0xROLE) {
      const _0xGUILD = interaction.guild;
      const _0xKEYS = _0xREAD_KEYS();
      const _0xMEMBERS = await _0xGUILD.members.fetch();
      const _0xIDS = new Set(_0xMEMBERS.filter(m => m.roles.cache.has(_0xROLE.id)).map(m => m.id));
      const _0xNEW = _0xKEYS.filter(k => !(_0xIDS.has(k.userId) && String(k.scriptId) === String(_0xSCRIPT_ID)));
      await _0xPERSIST_KEYS(_0xNEW);
    }
    
    await interaction.reply({ content: `✅ Blacklisted ${_0xUSER ? `<@${_0xUSER.id}>` : `<@&${_0xROLE.id}>`}${_0xSCRIPT_ID ? " for script" : " globally"}`, ephemeral: true }).catch(() => {});
  }
  
  async function _0xCMD_PREMIUM(interaction) {
    const _0xTARGET = interaction.options.getUser("user") || interaction.user;
    const _0xP = await _0xCHECK_PREMIUM(_0xTARGET.id);
    const _0xU = await _0xCHECK_ULTRA(_0xTARGET.id);
    const _0xPLAN = _0xU ? "Ultra" : _0xP ? "Premium" : "Free";
    
    const _0xEMBED = new EmbedBuilder().setTitle("👑 Premium Status").setDescription(`**${_0xTARGET.tag}**\nPlan: **${_0xPLAN}**`).setColor(_0xU ? 0xA855F7 : _0xP ? 0xFFD700 : 0x99AAB5);
    await interaction.reply({ embeds: [_0xEMBED], ephemeral: true }).catch(() => {});
  }
  
  async function _0xCMD_MYSCRIPTS(interaction) {
    const _0xSCRIPTS = await _0xGET_SCRIPTS(interaction.user.id);
    if (_0xSCRIPTS.length === 0) return interaction.reply({ content: "❌ No scripts", ephemeral: true }).catch(() => {});
    
    const _0xLIST = _0xSCRIPTS.map((s, i) => `${i + 1}. **${s.name}** (\`${s.id}\`)`).join("\n");
    const _0xEMBED = new EmbedBuilder().setTitle("📜 Your Scripts").setDescription(_0xLIST).setColor(0x5865F2);
    await interaction.reply({ embeds: [_0xEMBED], ephemeral: true }).catch(() => {});
  }
  
  async function _0xCMD_GEN_APIKEY(interaction) {
    await interaction.deferReply({ ephemeral: true }).catch(() => {});
    const _0xPLAN = interaction.options.getString("plan");
    const _0xDURATION = interaction.options.getString("duration");
    const _0xAMOUNT = interaction.options.getInteger("amount") || 1;
    
    const _0xPARSE = _0xPARSE_DURATION(_0xDURATION);
    if (!_0xPARSE) return interaction.editReply({ content: "❌ Invalid duration" }).catch(() => {});
    
    try {
      const _0xRES = await axios.post(`${_0xCFG.apiBase}/api/premiumkey/create`, { durationMs: _0xPARSE.ms, amount: _0xAMOUNT, createdBy: interaction.user.id, plan: _0xPLAN }, { headers: _0xHEADERS, timeout: 8000 });
      const _0xEMBED = new EmbedBuilder().setTitle(`${_0xPLAN === "ultra" ? "⚡" : "👑"} ${_0xPLAN} Key(s)`).setColor(_0xPLAN === "ultra" ? 0xA855F7 : 0xFFD700).setDescription(_0xRES.data.keys.map(k => `\`${k}\``).join("\n")).addFields({ name: "Duration", value: _0xPARSE.label, inline: true }, { name: "Amount", value: String(_0xAMOUNT), inline: true }, { name: "Redeem", value: `${_0xCFG.apiBase}/redeem` }).setFooter({ text: "Lua Security" }).setTimestamp();
      await interaction.editReply({ embeds: [_0xEMBED] }).catch(() => {});
    } catch (err) {
      await interaction.editReply({ content: "❌ Failed to create keys" }).catch(() => {});
    }
  }
  
  async function _0xCMD_KEYPREMIUM(interaction) {
    await interaction.deferReply({ ephemeral: true }).catch(() => {});
    const _0xDURATION = interaction.options.getString("duration");
    const _0xAMOUNT = interaction.options.getInteger("amount") || 1;
    const _0xPARSE = _0xPARSE_DURATION(_0xDURATION);
    if (!_0xPARSE) return interaction.editReply({ content: "❌ Invalid duration" }).catch(() => {});
    
    try {
      const _0xRES = await axios.post(`${_0xCFG.apiBase}/api/premiumkey/create`, { durationMs: _0xPARSE.ms, amount: _0xAMOUNT, createdBy: interaction.user.id }, { headers: _0xHEADERS, timeout: 8000 });
      const _0xEMBED = new EmbedBuilder().setTitle("✦ Premium Key(s)").setColor(0xFFD700).setDescription(_0xRES.data.keys.map(k => `\`${k}\``).join("\n")).addFields({ name: "Duration", value: _0xPARSE.label, inline: true }, { name: "Amount", value: String(_0xAMOUNT), inline: true }, { name: "Redeem", value: `${_0xCFG.apiBase}/redeem` }).setFooter({ text: "THE LAB" }).setTimestamp();
      await interaction.editReply({ embeds: [_0xEMBED] }).catch(() => {});
    } catch (err) {
      await interaction.editReply({ content: "❌ Failed" }).catch(() => {});
    }
  }
  
  function _0xPARSE_DURATION(input) {
    const _0xS = String(input).trim().toLowerCase();
    if (["lifetime", "forever", "perm", "permanent", "0"].includes(_0xS)) return { ms: null, label: "Lifetime" };
    if (/^\d+$/.test(_0xS)) return { ms: parseInt(_0xS) * 86400000, label: `${_0xS} day(s)` };
    const _0xM = _0xS.match(/^(\d+)\s*([smhdwy])?$/);
    if (!_0xM) return null;
    const _0xN = parseInt(_0xM[1]);
    const _0xU = (_0xM[2] || "m").toLowerCase();
    const _0xMULT = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000, y: 31536000000 }[_0xU];
    return { ms: _0xN * _0xMULT, label: `${_0xN} ${_0xU}` };
  }
  
  // ===== STORE INITIALIZATION =====
  async function _0xINIT_STORE() {
    const _0xSPECS = [
      ["keys", []], ["botconfig", {}], ["blacklist", []], ["premium", {}], ["hwid_cooldowns", {}], ["cookies", []]
    ];
    const _0xDATA_DIR = path.join(__dirname, "data");
    if (!fs.existsSync(_0xDATA_DIR)) fs.mkdirSync(_0xDATA_DIR, { recursive: true });
    
    for (let _0xATTEMPT = 1; _0xATTEMPT <= 8; _0xATTEMPT++) {
      try {
        for (const [_0xNAME, _0xFALLBACK] of _0xSPECS) {
          let _0xDATA = await _0xPULL_STORE(_0xNAME);
          if ((Array.isArray(_0xFALLBACK) && _0xDATA.length === 0) || (!Array.isArray(_0xFALLBACK) && Object.keys(_0xDATA).length === 0)) {
            const _0xFILE = path.join(_0xDATA_DIR, `${_0xNAME}.json`);
            if (fs.existsSync(_0xFILE)) {
              const _0xLOCAL = _0xN.JSON.parse(fs.readFileSync(_0xFILE, "utf8"));
              if (Array.isArray(_0xLOCAL) && _0xLOCAL.length > 0) {
                await _0xPUSH_STORE(_0xNAME, _0xLOCAL);
                _0xDATA = _0xLOCAL;
              }
            }
          }
          if (_0xNAME === "keys" && Array.isArray(_0xDATA)) {
            _0xDATA = _0xDATA.map(k => ({ ...k, key: String(k.key || "").toLowerCase().trim(), scriptId: k.scriptId != null ? String(k.scriptId) : k.scriptId, userId: k.userId != null ? String(k.userId) : k.userId }));
          }
          _0xCACHE[_0xNAME] = _0xDATA ?? _0xFALLBACK;
        }
        _0xHYDRATED = true;
        _0xN.console.log(`🔑 Store ready: ${_0xREAD_KEYS().length} keys`);
        return;
      } catch (err) {
        _0xN.console.error(`⚠️ Store load ${_0xATTEMPT}/8:`, err.response?.data || err.message);
        if (_0xATTEMPT < 8) await new Promise(r => setTimeout(r, 1500 * _0xATTEMPT));
      }
    }
    _0xN.console.error("❌ Store load failed, using local fallback");
    for (const [_0xNAME, _0xFALLBACK] of _0xSPECS) {
      const _0xFILE = path.join(_0xDATA_DIR, `${_0xNAME}.json`);
      _0xCACHE[_0xNAME] = fs.existsSync(_0xFILE) ? _0xN.JSON.parse(fs.readFileSync(_0xFILE, "utf8")) : _0xFALLBACK;
    }
    _0xHYDRATED = false;
  }
  
  // ===== START =====
  _0xN.console.log("🚀 LUA SECURITY Secure Bot Starting...");
  await _0xINIT_STORE();
  await _0xSTART_BOTS();
  _0xN.console.log(`✅ ${_0xCLIENTS.length} bot(s) running`);
  
})();
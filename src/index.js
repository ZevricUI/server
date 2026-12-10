require('dotenv').config();
const express = require('express');
const {
  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder,
  PermissionFlagsBits, ChannelType
} = require('discord.js');
const { ROLE_DEFINITIONS, CATEGORY_DEFINITIONS, makeOverwrites } = require('./layout');

const app = express();
const PORT = Number(process.env.PORT) || 10000;

// Render requires a public HTTP server for Web Service deployments.
app.get('/', (_req, res) => res.status(200).send('Novex Marketplace Setup Bot is running.'));
app.get('/health', (_req, res) => res.status(200).json({
  status: 'ok',
  bot: clientReady ? 'online' : 'starting',
  uptime_seconds: Math.floor(process.uptime())
}));

let clientReady = false;
const webServer = app.listen(PORT, '0.0.0.0', () => {
  console.log(`HTTP health server listening on port ${PORT}`);
});

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
if (!token || !clientId) {
  console.error('Missing DISCORD_TOKEN or CLIENT_ID. Copy .env.example to .env and fill them in.');
  process.exit(1);
}

const command = new SlashCommandBuilder()
  .setName('setup-marketplace')
  .setDescription('Add the marketplace roles, categories, channels and forum tags to this server.')
  .addBooleanOption(option => option
    .setName('confirm')
    .setDescription('Set this to true to confirm that the layout should be created.')
    .setRequired(true));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
let setupRunning = false;

async function registerCommand() {
  const rest = new REST({ version: '10' }).setToken(token);
  const body = [command.toJSON()];
  if (process.env.GUILD_ID) {
    await rest.put(Routes.applicationGuildCommands(clientId, process.env.GUILD_ID), { body });
    console.log(`Registered /setup-marketplace in guild ${process.env.GUILD_ID}`);
  } else {
    await rest.put(Routes.applicationCommands(clientId), { body });
    console.log('Registered /setup-marketplace globally. Global commands can take time to appear.');
  }
}

async function createOrReuseRoles(guild, report) {
  const roleMap = new Map();
  for (const def of ROLE_DEFINITIONS) {
    let role = guild.roles.cache.find(r => r.name === def.name);
    if (role) {
      report.rolesReused++;
    } else {
      role = await guild.roles.create({
        name: def.name,
        color: def.color,
        permissions: def.permissions,
        hoist: def.hoist,
        mentionable: false,
        reason: 'Marketplace layout setup'
      });
      report.rolesCreated++;
    }
    roleMap.set(def.name, role);
  }
  return roleMap;
}

async function createOrReuseCategory(guild, def, roleMap, report) {
  let category = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === def.name);
  if (category) {
    report.categoriesReused++;
  } else {
    category = await guild.channels.create({
      name: def.name,
      type: ChannelType.GuildCategory,
      permissionOverwrites: makeOverwrites(guild, roleMap, def.kind),
      reason: 'Marketplace layout setup'
    });
    report.categoriesCreated++;
  }
  return category;
}

async function createOrReuseChannel(guild, category, channelDef, roleMap, kind, report) {
  let channel = guild.channels.cache.find(c => c.name === channelDef.name && c.parentId === category.id && c.type === channelDef.type);
  if (channel) {
    report.channelsReused++;
    return channel;
  }

  const options = {
    name: channelDef.name,
    type: channelDef.type,
    parent: category.id,
    topic: channelDef.topic,
    permissionOverwrites: makeOverwrites(guild, roleMap, kind),
    reason: 'Marketplace layout setup'
  };
  if (channelDef.type === ChannelType.GuildForum) {
    options.availableTags = channelDef.availableTags;
    options.defaultReactionEmoji = { name: '🛍️' };
    options.defaultSortOrder = 0;
  }
  channel = await guild.channels.create(options);
  report.channelsCreated++;
  return channel;
}

async function buildLayout(guild) {
  const report = { rolesCreated: 0, rolesReused: 0, categoriesCreated: 0, categoriesReused: 0, channelsCreated: 0, channelsReused: 0, errors: [] };
  await guild.roles.fetch();
  await guild.channels.fetch();
  const roleMap = await createOrReuseRoles(guild, report);

  for (const categoryDef of CATEGORY_DEFINITIONS) {
    try {
      const category = await createOrReuseCategory(guild, categoryDef, roleMap, report);
      for (const channelDef of categoryDef.channels) {
        try {
          await createOrReuseChannel(guild, category, channelDef, roleMap, categoryDef.kind, report);
        } catch (error) {
          report.errors.push(`${channelDef.name}: ${error.message}`);
        }
      }
    } catch (error) {
      report.errors.push(`${categoryDef.name}: ${error.message}`);
    }
  }
  return report;
}

client.once('ready', () => {
  clientReady = true;
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('shardDisconnect', () => { clientReady = false; });
client.on('shardResume', () => { clientReady = true; });

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'setup-marketplace') return;
  if (!interaction.inGuild()) {
    return interaction.reply({ content: 'This command can only be used inside a server.', ephemeral: true });
  }
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: 'You need the **Administrator** permission to run this command.', ephemeral: true });
  }
  if (!interaction.options.getBoolean('confirm')) {
    return interaction.reply({ content: 'No changes made. Run `/setup-marketplace confirm:true` when you are ready.', ephemeral: true });
  }
  if (setupRunning) {
    return interaction.reply({ content: 'A marketplace setup is already running. Please wait for it to finish.', ephemeral: true });
  }

  setupRunning = true;
  await interaction.reply({ content: 'Building the marketplace layout. Existing matching roles and channels will be reused; other server content will be left alone. This may take a few minutes.', ephemeral: true });
  try {
    const report = await buildLayout(interaction.guild);
    const lines = [
      '## Marketplace setup finished',
      `**Roles:** ${report.rolesCreated} created · ${report.rolesReused} reused`,
      `**Categories:** ${report.categoriesCreated} created · ${report.categoriesReused} reused`,
      `**Channels:** ${report.channelsCreated} created · ${report.channelsReused} reused`
    ];
    if (report.errors.length) {
      lines.push('', `**Items that could not be created (${report.errors.length}):**`, ...report.errors.slice(0, 10).map(e => `• ${e}`));
      if (report.errors.length > 10) lines.push(`• And ${report.errors.length - 10} more. Check the Render logs.`);
    }
    lines.push('', 'Note: existing matching channels and categories are reused without changing their current settings. Assign staff and seller roles to the right people manually.');
    await interaction.editReply({ content: lines.join('\n') });
  } catch (error) {
    console.error('Marketplace setup failed:', error);
    await interaction.editReply({ content: `Setup stopped: ${error.message}\nCheck that the bot has **Manage Roles**, **Manage Channels**, and a role positioned above the roles it needs to manage.` });
  } finally {
    setupRunning = false;
  }
});

(async () => {
  try {
    await registerCommand();
    await client.login(token);
  } catch (error) {
    console.error('Startup error:', error);
    webServer.close(() => process.exit(1));
  }
})();

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, async () => {
    console.log(`Received ${signal}; shutting down.`);
    try { await client.destroy(); } catch {}
    webServer.close(() => process.exit(0));
  });
}

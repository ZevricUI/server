const { ChannelType, PermissionFlagsBits } = require('discord.js');

const ROLE_DEFINITIONS = [
  { name: '👑 Owner', color: '#F1C40F', permissions: [PermissionFlagsBits.Administrator], hoist: true },
  { name: '💠 Co-Owner', color: '#E67E22', permissions: [PermissionFlagsBits.Administrator], hoist: true },
  { name: '🔱 Management', color: '#9B59B6', permissions: [PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ManageRoles, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ViewAuditLog], hoist: true },
  { name: '⚙️ Administrator', color: '#E74C3C', permissions: [PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ManageRoles, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.KickMembers, PermissionFlagsBits.BanMembers, PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ViewAuditLog], hoist: true },
  { name: '🛡️ Head Staff', color: '#2980B9', permissions: [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ViewAuditLog], hoist: true },
  { name: '🔨 Moderator', color: '#3498DB', permissions: [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.KickMembers, PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ViewAuditLog], hoist: true },
  { name: '🎫 Support Team', color: '#1ABC9C', permissions: [], hoist: true },
  { name: '💻 Developer', color: '#5865F2', permissions: [], hoist: true },
  { name: '🎨 Designer', color: '#D16BA5', permissions: [], hoist: true },
  { name: '💎 Premium', color: '#00B8D9', permissions: [], hoist: true },
  { name: '🛒 Customer', color: '#2ECC71', permissions: [], hoist: true },
  { name: '🤝 Verified Seller', color: '#F39C12', permissions: [], hoist: true },
  { name: '🏪 Seller', color: '#E67E22', permissions: [], hoist: true },
  { name: '🌟 VIP Customer', color: '#F1C40F', permissions: [], hoist: true },
  { name: '🤖 Bot', color: '#95A5A6', permissions: [], hoist: false },
  { name: '💬 Member', color: '#AAB8D0', permissions: [], hoist: false },
  { name: '✅ Verified', color: '#57F287', permissions: [], hoist: false },
  { name: '🔔 Announcements', color: '#5865F2', permissions: [], hoist: false },
  { name: '🎁 Giveaways', color: '#EB459E', permissions: [], hoist: false },
  { name: '📢 Updates', color: '#00A8FC', permissions: [], hoist: false }
];

const STAFF_ROLE_NAMES = [
  '👑 Owner', '💠 Co-Owner', '🔱 Management', '⚙️ Administrator',
  '🛡️ Head Staff', '🔨 Moderator', '🎫 Support Team'
];
const SELLER_ROLE_NAMES = ['🤝 Verified Seller', '🏪 Seller'];
const ALL_STAFF_NAMES = [...STAFF_ROLE_NAMES, '💻 Developer', '🎨 Designer'];

const text = (name, topic) => ({ name, type: ChannelType.GuildText, topic });
const forum = (name, topic, tags) => ({ name, type: ChannelType.GuildForum, topic, availableTags: tags.map(name => ({ name })) });

const CATEGORY_DEFINITIONS = [
  {
    name: '📌 INFORMATION', kind: 'public-readonly', channels: [
      text('👋・welcome', 'Welcome to the marketplace. Start here.'),
      text('📢・announcements', 'Official server announcements.'),
      text('📜・terms-of-service', 'Read the marketplace terms before purchasing.'),
      text('📋・server-information', 'Useful information about the marketplace.'),
      text('🎭・get-roles', 'Choose notification and community roles.'),
      text('🤝・partnerships', 'Partnership information and enquiries.')
    ]
  },
  {
    name: '🛍️ MARKETPLACE', kind: 'marketplace', channels: [
      forum('💻・script-services', 'Browse scripts, software, automation and custom development.', ['Free', 'Paid', 'Custom', 'Premade', 'Lua', 'Python', 'JavaScript', 'Other']),
      forum('🤖・discord-services', 'Discord bots, server setups, templates and automation.', ['Bots', 'Server Setup', 'Templates', 'Automation', 'Custom', 'Other']),
      forum('🎮・roblox-services', 'Roblox scripting, development, building and design services.', ['Scripting', 'Building', 'UI', 'GFX', 'Development', 'Other']),
      forum('📈・social-boosts', 'Browse social media promotion and growth services. Only list services that comply with each platform’s rules.', ['Instagram', 'TikTok', 'YouTube', 'Discord', 'Other']),
      forum('📱・app-services', 'App development, configuration, tools and digital services.', ['Development', 'Custom Apps', 'Tools', 'Setup', 'Other'])
    ]
  },
  {
    name: '💬 COMMUNITY', kind: 'community', channels: [
      text('💬・general-chat', 'Chat with the community.'),
      text('📸・showcase', 'Show off your projects and creations.'),
      forum('⭐・customer-reviews', 'Share honest feedback about completed orders.', ['Positive', 'Neutral', 'Negative', 'Resolved']),
      forum('💡・suggestions', 'Suggest improvements for the marketplace.', ['Suggestion', 'Feedback', 'Accepted', 'Declined']),
      text('🤝・looking-for-services', 'Post what you need and let approved sellers respond.'),
      text('🎉・giveaways', 'Community giveaways and events.'),
      text('📊・polls', 'Community polls.')
    ]
  },
  {
    name: '🎧 SUPPORT', kind: 'support', channels: [
      text('🎫・open-a-ticket', 'Open a private support or order ticket.'),
      text('❓・frequently-asked-questions', 'Answers to common questions.'),
      text('📦・order-status', 'Information about order progress and updates.'),
      text('🚨・report-a-user', 'Instructions for privately reporting a concern.')
    ]
  },
  {
    name: '🛡️ STAFF', kind: 'staff', channels: [
      text('💬・staff-chat', 'Private staff discussion.'),
      text('📋・staff-information', 'Staff procedures and internal information.'),
      forum('📝・staff-applications', 'Staff applications and recruitment.', ['New', 'Under Review', 'Accepted', 'Declined']),
      text('📊・staff-performance', 'Internal staff performance tracking.'),
      text('⚠️・staff-reports', 'Internal staff reports and follow-ups.')
    ]
  },
  {
    name: '🔒 LOGS', kind: 'logs', channels: [
      text('📑・ticket-logs', 'Ticket system logs.'),
      text('🛒・purchase-logs', 'Purchase and order logs.'),
      text('👤・member-logs', 'Member join and leave logs.'),
      text('🛡️・moderation-logs', 'Moderation action logs.'),
      text('🤖・bot-logs', 'Bot events and error logs.')
    ]
  },
  {
    name: '✨ EXTRA', kind: 'community', channels: [
      forum('🆓・freebies', 'Free scripts, templates and resources.', ['Scripts', 'Templates', 'Resources', 'Other']),
      text('📰・changelog', 'Marketplace and server updates.'),
      text('🚩・scam-reports', 'How to report suspected scams privately.')
    ]
  }
];

function makeOverwrites(guild, roleMap, kind) {
  const everyone = guild.roles.everyone.id;
  const staff = ALL_STAFF_NAMES.map(n => roleMap.get(n)).filter(Boolean);
  const sellers = SELLER_ROLE_NAMES.map(n => roleMap.get(n)).filter(Boolean);
  const overwrites = [];
  const add = (id, allow = [], deny = []) => overwrites.push({ id, allow, deny });

  if (kind === 'staff' || kind === 'logs') {
    add(everyone, [], [PermissionFlagsBits.ViewChannel]);
    for (const role of staff) add(role.id, [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages, PermissionFlagsBits.SendMessagesInThreads, PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.ManageMessages]);
    return overwrites;
  }

  add(everyone, [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory], []);
  if (kind === 'public-readonly') {
    add(everyone, [], [PermissionFlagsBits.SendMessages, PermissionFlagsBits.AddReactions, PermissionFlagsBits.CreatePublicThreads]);
    for (const role of staff) add(role.id, [PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageMessages]);
  } else if (kind === 'marketplace') {
    // Everyone can browse and reply to listings; only sellers and staff can create forum posts.
    add(everyone, [PermissionFlagsBits.SendMessagesInThreads], [PermissionFlagsBits.SendMessages, PermissionFlagsBits.CreatePublicThreads]);
    for (const role of sellers) add(role.id, [PermissionFlagsBits.SendMessages, PermissionFlagsBits.SendMessagesInThreads, PermissionFlagsBits.CreatePublicThreads]);
    for (const role of staff) add(role.id, [PermissionFlagsBits.SendMessages, PermissionFlagsBits.SendMessagesInThreads, PermissionFlagsBits.CreatePublicThreads, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ManageThreads]);
  } else if (kind === 'community') {
    add(everyone, [PermissionFlagsBits.SendMessages, PermissionFlagsBits.SendMessagesInThreads, PermissionFlagsBits.AddReactions, PermissionFlagsBits.CreatePublicThreads]);
    for (const role of staff) add(role.id, [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ManageThreads]);
  } else if (kind === 'support') {
    add(everyone, [PermissionFlagsBits.SendMessages, PermissionFlagsBits.AddReactions]);
    for (const role of staff) add(role.id, [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ManageThreads]);
  }
  return overwrites;
}

module.exports = { ROLE_DEFINITIONS, CATEGORY_DEFINITIONS, makeOverwrites };

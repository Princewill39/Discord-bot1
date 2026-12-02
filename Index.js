const { Client, GatewayIntentBits, AttachmentBuilder, EmbedBuilder } = require('discord.js');

let canvasLib = null;
try { canvasLib = require('canvas'); } catch(e){ console.log('Canvas not installed, using embed fallback'); }

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

function getChannel(guild) {
  if (guild.systemChannel) return guild.systemChannel;
  const names = ['welcome', 'general', 'chat', 'lobby'];
  for (const n of names) {
    const ch = guild.channels.cache.find(c => c.name.toLowerCase().includes(n) && c.isTextBased());
    if (ch) return ch;
  }
  return guild.channels.cache.find(c => c.isTextBased());
}

async function makeWelcomeCard(member, type) {
  const { createCanvas, loadImage } = canvasLib;
  const canvas = createCanvas(800, 400);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 800, 400);

  // Top color bar
  ctx.fillStyle = type === 'welcome' ? '#3b82f6' : '#ec4899';
  ctx.fillRect(0, 0, 800, 12);
  ctx.fillRect(0, 388, 800, 12);

  // Avatar circle
  try {
    const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'png', size: 256 }));
    ctx.save();
    ctx.beginPath();
    ctx.arc(400, 140, 80, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 320, 60, 160, 160);
    ctx.restore();
    // Ring
    ctx.beginPath();
    ctx.arc(400, 140, 80, 0, Math.PI * 2);
    ctx.strokeStyle = type === 'welcome' ? '#3b82f6' : '#ec4899';
    ctx.lineWidth = 6;
    ctx.stroke();
  } catch(e){}

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Sans';
  ctx.fillText(type === 'welcome' ? 'WELCOME' : 'GOODBYE', 400, 290);

  ctx.fillStyle = type === 'welcome' ? '#60a5fa' : '#f472b6';
  ctx.font = 'bold 28px Sans';
  ctx.fillText(member.user.username, 400, 330);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px Sans';
  ctx.fillText(
    type === 'welcome'
    ? `You are member #${member.guild.memberCount} in ${member.guild.name}`
    : `We will miss you! ${member.guild.memberCount} members left`,
    400, 362
  );

  return canvas.toBuffer();
}

client.on('guildMemberAdd', async (member) => {
  console.log(`JOIN: ${member.user.tag}`);
  const channel = getChannel(member.guild);
  if (!channel) return;
  try {
    if (canvasLib) {
      const buffer = await makeWelcomeCard(member, 'welcome');
      const file = new AttachmentBuilder(buffer, { name: 'welcome.png' });
      await channel.send({ content: `Welcome ${member} to **${member.guild.name}**! 🎉`, files: [file] });
    } else {
      throw new Error('no canvas');
    }
  } catch(e) {
    console.log('Card failed, using embed:', e.message);
    const embed = new EmbedBuilder().setColor('#3b82f6').setTitle('WELCOME 🎉').setDescription(`Welcome ${member}! You are member #${member.guild.memberCount}`).setThumbnail(member.user.displayAvatarURL());
    await channel.send({ embeds: [embed] });
  }
});

client.on('guildMemberRemove', async (member) => {
  console.log(`LEAVE: ${member.user.tag}`);
  const channel = getChannel(member.guild);
  if (!channel) return;
  try {
    if (canvasLib) {
      const buffer = await makeWelcomeCard(member, 'goodbye');
      const file = new AttachmentBuilder(buffer, { name: 'goodbye.png' });
      await channel.send({ content: `**${member.user.username}** left us 👋`, files: [file] });
    } else throw new Error('no canvas');
  } catch(e) {
    const embed = new EmbedBuilder().setColor('#ec4899').setTitle('GOODBYE 👋').setDescription(`**${member.user.username}** left us. We will miss you!`);
    await channel.send({ embeds: [embed] });
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!ping') message.reply('Pong!');
  if (message.content === '!testwelcome') {
    const fakeMember = message.member;
    const channel = getChannel(message.guild);
    message.reply(`Testing welcome card in ${channel}...`);
    // Trigger card manually
    try {
      const buffer = await makeWelcomeCard(fakeMember, 'welcome');
      const file = new AttachmentBuilder(buffer, { name: 'welcome.png' });
      channel.send({ content: `Test Welcome ${message.author} 🎉`, files: [file] });
    } catch(e) { message.reply('Card failed: ' + e.message); }
  }
});

client.once('ready', () => console.log(`Logged in as ${client.user.tag}`));
client.login(process.env.DISCORD_TOKEN);

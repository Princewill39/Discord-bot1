const { Client, GatewayIntentBits, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('canvas');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

async function makeCard(member, type) {
  const canvas = createCanvas(800, 350);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b0e1a';
  ctx.fillRect(0, 0, 800, 350);
  ctx.strokeStyle = type === 'welcome' ? '#3b82f6' : '#ec4899';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 784, 334);
  try {
    const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'png', size: 256 }));
    ctx.save();
    ctx.beginPath();
    ctx.arc(400, 110, 70, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 330, 40, 140, 140);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(400, 110, 70, 0, Math.PI * 2);
    ctx.strokeStyle = type === 'welcome' ? '#3b82f6' : '#ec4899';
    ctx.lineWidth = 5;
    ctx.stroke();
  } catch(e){}
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Sans';
  ctx.fillText(type === 'welcome' ? 'WELCOME' : 'GOODBYE', 400, 235);
  ctx.fillStyle = type === 'welcome' ? '#3b82f6' : '#ec4899';
  ctx.font = 'bold 26px Sans';
  ctx.fillText(member.user.username, 400, 270);
  ctx.fillStyle = '#9ca3af';
  ctx.font = '18px Sans';
  ctx.fillText(type === 'welcome' ? `Welcome to the family! You are member #${member.guild.memberCount}` : `We will miss you! ${member.guild.memberCount} members left`, 400, 300);
  return canvas.toBuffer();
}

client.on('guildMemberAdd', async (member) => {
  const channel = member.guild.systemChannel;
  if (!channel) return;
  const buffer = await makeCard(member, 'welcome');
  const file = new AttachmentBuilder(buffer, { name: 'welcome.png' });
  channel.send({ content: `Welcome ${member} to **${member.guild.name}**! 🎉`, files: [file] });
});

client.on('guildMemberRemove', async (member) => {
  const channel = member.guild.systemChannel;
  if (!channel) return;
  const buffer = await makeCard(member, 'goodbye');
  const file = new AttachmentBuilder(buffer, { name: 'goodbye.png' });
  channel.send({ content: `**${member.user.username}** just left us. We'll miss you! 👋`, files: [file] });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!ping') message.reply('Pong!');
  if (message.content === '!help') message.reply('Commands: !ping, !help, !server, !ticket, !apply');
  if (message.content === '!server') message.reply(`Server: ${message.guild.name} | Members: ${message.guild.memberCount}`);
  if (message.content === '!ticket') message.reply('Ticket system coming soon! Please DM a staff member.');
  if (message.content === '!apply') message.reply('Apply here: DM a staff member for whitelist application!');
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);

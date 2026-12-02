const http = require('http');
http.createServer((req, res) => { res.writeHead(200); res.end('Bot is online!'); }).listen(process.env.PORT || 3000);

const { Client, GatewayIntentBits, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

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
  const ch = guild.channels.cache.find(c => c.name.toLowerCase().includes('welcome') && c.isTextBased());
  if (ch) return ch;
  return guild.channels.cache.find(c => c.name.toLowerCase().includes('general') && c.isTextBased());
}

async function makeWelcomeCard(member) {
  const canvas = createCanvas(1000, 400);
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1000, 400);
  grad.addColorStop(0, '#2b1055');
  grad.addColorStop(0.5, '#7597de');
  grad.addColorStop(1, '#e040fb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1000, 400);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(20, 20, 960, 360, 30);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * 1000, Math.random() * 400, Math.random() * 3 + 1, 0, Math.PI * 2);
    ctx.fill();
  }

  try {
    const avatarURL = member.user.displayAvatarURL({ extension: 'png', size: 512 });
    const avatar = await loadImage(avatarURL);
    ctx.save();
    ctx.beginPath();
    ctx.arc(200, 200, 120, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 80, 80, 240, 240);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(200, 200, 120, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();
  } catch (e) { console.log('avatar fail', e); }

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = '600 32px sans-serif';
  ctx.fillText('WELCOME TO', 380, 130);

  ctx.font = '900 52px sans-serif';
  ctx.fillText('Grand Lagos RP', 380, 210);

  ctx.font = '400 28px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(`Member #${member.guild.memberCount}`, 380, 265);

  ctx.font = '600 26px sans-serif';
  ctx.fillStyle = '#ffd700';
  ctx.fillText(`@${member.user.username}`, 380, 310);

  return canvas.encode('png');
}

client.on('guildMemberAdd', async (member) => {
  const channel = getChannel(member.guild);
  if (!channel) return;
  try {
    const buffer = await makeWelcomeCard(member);
    const attachment = new AttachmentBuilder(buffer, { name: 'welcome.png' });
    await channel.send({ content: `Welcome ${member} to **Grand Lagos RP**! 🎉`, files: [attachment] });
  } catch (e) { console.log(e); }
});

client.on('guildMemberRemove', async (member) => {
  const channel = getChannel(member.guild);
  if (!channel) return;
  await channel.send(`👋 **${member.user.username}** left us. We will miss you! Now **${member.guild.memberCount}** members.`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!ping') message.reply('Pong! Bot is ON');
  if (message.content === '!testwelcome') {
    try {
      const buffer = await makeWelcomeCard(message.member);
      const attachment = new AttachmentBuilder(buffer, { name: 'welcome.png' });
      await message.channel.send({ content: `Welcome ${message.author} to **Grand Lagos RP**! 🎉`, files: [attachment] });
    } catch (e) { message.reply('Error: ' + e.message); }
  }
});

client.once('ready', () => console.log(`Logged in as ${client.user.tag}`));
client.login(process.env.DISCORD_TOKEN);

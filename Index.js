// Fake web server so Render Web Service doesn't timeout
const http = require('http');
http.createServer((req, res) => { res.writeHead(200); res.end('Bot is online!'); }).listen(process.env.PORT || 3000);

const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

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

client.on('guildMemberAdd', async (member) => {
  console.log(`JOIN: ${member.user.tag}`);
  const channel = getChannel(member.guild);
  if (!channel) { console.log('No channel found'); return; }
  const embed = new EmbedBuilder()
    .setColor('#3b82f6')
    .setTitle('🎉 WELCOME')
    .setDescription(`Welcome ${member} to **${member.guild.name}**!\n\nYou are member **#${member.guild.memberCount}**`)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setImage('https://i.imgur.com/6QbX6yA.gif')
    .setFooter({ text: `Welcome to ${member.guild.name}` })
    .setTimestamp();
  await channel.send({ content: `Welcome ${member}! 🎉`, embeds: [embed] });
});

client.on('guildMemberRemove', async (member) => {
  console.log(`LEAVE: ${member.user.tag}`);
  const channel = getChannel(member.guild);
  if (!channel) return;
  const embed = new EmbedBuilder()
    .setColor('#ec4899')
    .setTitle('👋 GOODBYE')
    .setDescription(`**${member.user.username}** left us. We will miss you!\n\nNow **${member.guild.memberCount}** members.`)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setTimestamp();
  await channel.send({ embeds: [embed] });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!ping') message.reply('Pong! Bot is ON');
  if (message.content === '!testwelcome') {
    const channel = getChannel(message.guild);
    if (!channel) return message.reply('No channel found!');
    message.reply(`Testing in: #${channel.name}`);
    const embed = new EmbedBuilder()
      .setColor('#3b82f6')
      .setTitle('🎉 WELCOME TEST')
      .setDescription(`Welcome ${message.author}! Test works!`)
      .setThumbnail(message.author.displayAvatarURL());
    channel.send({ embeds: [embed] });
  }
});

client.once('ready', () => console.log(`Logged in as ${client.user.tag}`));
client.login(process.env.DISCORD_TOKEN);

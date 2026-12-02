const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

function getWelcomeChannel(guild) {
  // 1. Try System Channel (from Discord Settings)
  if (guild.systemChannel) return guild.systemChannel;
  // 2. Try channel named welcome, general, chat
  const names = ['welcome', 'general', 'chat', 'lobby', 'main'];
  for (const name of names) {
    const ch = guild.channels.cache.find(c => c.name.toLowerCase().includes(name) && c.isTextBased());
    if (ch) return ch;
  }
  // 3. Try first text channel bot can send in
  return guild.channels.cache.find(c => c.isTextBased() && c.permissionsFor(guild.members.me).has('SendMessages'));
}

client.on('guildMemberAdd', async (member) => {
  console.log(`New member: ${member.user.tag} joined ${member.guild.name}`);
  const channel = getWelcomeChannel(member.guild);
  if (!channel) { console.log('No welcome channel found'); return; }
  
  const embed = new EmbedBuilder()
    .setColor('#3b82f6')
    .setTitle('WELCOME 🎉')
    .setDescription(`Welcome to the family ${member}! \n\nYou are member **#${member.guild.memberCount}** in **${member.guild.name}**`)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setImage('https://i.imgur.com/6QbX6yA.gif')
    .setFooter({ text: `Welcome to ${member.guild.name}` })
    .setTimestamp();

  channel.send({ content: `Welcome ${member}! 🎉`, embeds: [embed] }).catch(e => console.log(e));
});

client.on('guildMemberRemove', async (member) => {
  console.log(`Member left: ${member.user.tag}`);
  const channel = getWelcomeChannel(member.guild);
  if (!channel) return;
  
  const embed = new EmbedBuilder()
    .setColor('#ec4899')
    .setTitle('GOODBYE 👋')
    .setDescription(`**${member.user.username}** just left us. We will miss you! \n\nWe now have **${member.guild.memberCount}** members.`)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setFooter({ text: `Goodbye from ${member.guild.name}` })
    .setTimestamp();

  channel.send({ embeds: [embed] }).catch(e => console.log(e));
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.content === '!ping') message.reply('Pong!');
  if (message.content === '!help') message.reply('Commands: !ping, !help, !server, !ticket, !apply');
  if (message.content === '!server') message.reply(`Server: ${message.guild.name} | Members: ${message.guild.memberCount}`);
  if (message.content === '!ticket') message.reply('Ticket system coming soon! Please DM a staff member.');
  if (message.content === '!apply') message.reply('Apply here: DM a staff member for whitelist application!');
  if (message.content === '!testwelcome') {
    // Test command to see if welcome works
    const channel = getWelcomeChannel(message.guild);
    message.reply(`Welcome channel is: ${channel ? channel.name : 'NOT FOUND - set System Channel in Settings'}`);
  }
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);

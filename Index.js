const express = require('express');
const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const app = express();
app.get('/', (req, res) => res.send('Bot Online!'));
app.listen(3000);

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

client.once('ready', () => console.log(`Online as ${client.user.tag}`));

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;
  if (!msg.content.startsWith('!')) return;
  const args = msg.content.slice(1).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();

  if (cmd === 'ping') return msg.reply('Pong! Bot is working!');

  if (cmd === 'kick') {
    if (!msg.member.permissions.has(PermissionsBitField.Flags.KickMembers)) return msg.reply('No permission');
    const m = msg.mentions.members.first();
    if (!m) return msg.reply('Use: !kick @user reason');
    await m.kick(args.slice(1).join(' ') || 'No reason');
    return msg.reply(`Kicked ${m.user.tag}`);
  }

  if (cmd === 'ban') {
    if (!msg.member.permissions.has(PermissionsBitField.Flags.BanMembers)) return msg.reply('No permission');
    const m = msg.mentions.members.first();
    if (!m) return msg.reply('Use: !ban @user reason');
    await m.ban({ reason: args.slice(1).join(' ') || 'No reason' });
    return msg.reply(`Banned ${m.user.tag}`);
  }

  if (cmd === 'timeout') {
    if (!msg.member.permissions.has(PermissionsBitField.Flags.ModerateMembers)) return msg.reply('No permission');
    const m = msg.mentions.members.first();
    if (!m) return msg.reply('Use: !timeout @user 10m reason');
    const time = args[1];
    const match = time.match(/^(\d+)([smhd])$/);
    const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    await m.timeout(parseInt(match[1]) * mult[match[2]], args.slice(2).join(' ') || 'No reason');
    return msg.reply(`Timed out ${m.user.tag} for ${time}`);
  }
});

client.login(process.env.DISCORD_TOKEN);

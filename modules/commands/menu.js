module.exports.config = {
    name: "menu",
    version: "4.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "Show available commands",
    commandCategory: "Info",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const p = global.config.PREFIX || "|";

    const menuText = `╔══════════════════╗
║  🤖 Van Commands ║
╚══════════════════╝

🔧 【 Admin 】
${p}nk [name] / ${p}nk off — Nickname lock
${p}vx [name] / ${p}vx off — Group name lock
${p}lock on/off — Bot access lock
${p}kick — Kick member (reply)
${p}admin — Promote to admin (reply)
${p}re — Remove admin (reply)
${p}ki — Leave this group
${p}km — Leave ALL groups
${p}ad — Add bot admin (reply)
${p}ad re — Remove bot admin (reply)

👥 【 Members 】
${p}adduser [link/uid]
${p}rn — Stop auto-rejoin
${p}rn on — Enable auto-rejoin

📢 【 Auto Send 】
${p}sr [sec] [msg] / ${p}sr off

🤖 【 AI 】
${p}ai [question]

🖼 【 Media 】
${p}hd — Enhance image (reply)

🛠 【 Dev 】
${p}js [command] — Test command file
${p}js eval [code] — Run JS code

ℹ️ 【 Info 】
${p}id — Group & user IDs
${p}up — Bot uptime
${p}menu — This menu

━━━━━━━━━━━━━━━━━━━━
Van Sama 👑`;

    api.sendMessage(menuText, threadID, messageID);
};

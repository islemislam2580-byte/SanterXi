module.exports.config = {
    name: "menu",
    version: "3.0.0",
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
${p}nk [name] / ${p}nk off
${p}vx [name] / ${p}vx off
${p}lock on / ${p}lock off
${p}re — Delete bot message (reply)
${p}ki — Leave this group
${p}km — Leave ALL groups
${p}ad — Add bot admin (reply)
${p}ad re — Remove bot admin (reply)

👥 【 Members 】
${p}adduser [link/uid]

📢 【 Auto Send 】
${p}sr [sec] [msg] / ${p}sr off

🖼 【 Media 】
${p}hd — Enhance image (reply)
${p}pn [query] — Pinterest search

🤖 【 AI 】
${p}ai [question]

ℹ️ 【 Info 】
${p}id — Group & user ID
${p}up — Bot status & uptime
${p}menu — This menu

━━━━━━━━━━━━━━━━━━━━
Van Sama 👑`;

    api.sendMessage(menuText, threadID, messageID);
};

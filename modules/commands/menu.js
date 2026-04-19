module.exports.config = {
    name: "menu",
    version: "2.0.0",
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
${p}nk [name] — Nickname protection ON
${p}nk off — Nickname protection OFF
${p}vx [name] — Group name protection ON
${p}vx off — Group name protection OFF
${p}lock on/off — Lock bot to admins only
${p}re — Delete a bot message (reply)
${p}ki — Bot leaves the group
${p}ad — Add member as bot admin (reply)
${p}ad re — Remove bot admin (reply)

👥 【 Members 】
${p}adduser [link/uid] — Add user to group

📢 【 Auto Send 】
${p}sr [sec] [msg] — Repeat a message
${p}sr off — Stop repeating

🖼 【 Media 】
${p}hd — Enhance image quality (reply)

🤖 【 AI 】
${p}ai [question] — Ask the AI

ℹ️ 【 Info 】
${p}id — Show group ID
${p}up — Bot status & uptime
${p}menu — Show this menu

━━━━━━━━━━━━━━━━━━━━
Van Sama 👑`;

    api.sendMessage(menuText, threadID, messageID);
};

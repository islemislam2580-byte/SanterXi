const fs   = require("fs");
const path = require("path");

module.exports.config = {
    name: "menu",
    version: "7.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "عرض الأوامر العامة",
    commandCategory: "Info",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const p = global.config.PREFIX || "/";

    const menu1Commands = [
        { cmd: "ai",    desc: "ذكاء اصطناعي 🤖" },
        { cmd: "mu",    desc: "تحميل موسيقى 🎵" },
        { cmd: "pn",    desc: "بحث Pinterest 📌" },
        { cmd: "rt",    desc: "تحويل نص لصوت 🗣️" },
        { cmd: "pr",    desc: "صورة البروفايل 🖼️" },
        { cmd: "hd",    desc: "تحسين جودة الصورة ✨" },
        { cmd: "id",    desc: "معرفة ID 🆔" },
        { cmd: "up",    desc: "معلومات البوت ⚙️" },
        { cmd: "files", desc: "ملفات البوت 📁" },
        { cmd: "menu",  desc: "القائمة 1 📋" },
        { cmd: "menu2", desc: "القائمة 2 📋" },
    ];

    let text = "";
    text += `╔══════════════════════╗\n`;
    text += `║   🤖  Van Sama 👑   ║\n`;
    text += `║    ─ القائمة 1 ─    ║\n`;
    text += `╚══════════════════════╝\n\n`;

    menu1Commands.forEach((item, i) => {
        text += `${i + 1}. ${p}${item.cmd}  —  ${item.desc}\n`;
    });

    text += `\n━━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `البادئة: ${p}\n`;
    text += `للقائمة الثانية: ${p}menu2`;

    const gifPath = path.join(process.cwd(), "attached_assets", "Jamilm(GIF)_1776701099582.gif");

    if (fs.existsSync(gifPath)) {
        return api.sendMessage(
            { body: text, attachment: [fs.createReadStream(gifPath)] },
            threadID, messageID
        );
    }
    return api.sendMessage(text, threadID, messageID);
};

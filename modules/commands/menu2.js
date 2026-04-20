const fs   = require("fs");
const path = require("path");

module.exports.config = {
    name: "menu2",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "عرض أوامر الإدارة",
    commandCategory: "Info",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const p = global.config.PREFIX || "/";

    const adminCommands = [
        { cmd: "add",      desc: "إضافة ادمن 🛡️" },
        { cmd: "adduser",  desc: "إضافة عضو ➕" },
        { cmd: "ad",       desc: "ادمن البوت ⭐" },
        { cmd: "admin",    desc: "تعيين ادمن الغروب 👑" },
        { cmd: "kick",     desc: "طرد عضو 🦵" },
        { cmd: "re",       desc: "إزالة ادمن ❌" },
        { cmd: "kopl",     desc: "تفريغ الغروب 💣" },
        { cmd: "ki",       desc: "خروج البوت 🚪" },
        { cmd: "km",       desc: "خروج من كل الغروبات 🌀" },
        { cmd: "kl",       desc: "حذف رسالة 🗑️" },
        { cmd: "lock",     desc: "قفل البوت 🔒" },
        { cmd: "nk",       desc: "حماية الكنية 🏷️" },
        { cmd: "projict",  desc: "مسح الكنيات 🧹" },
        { cmd: "pi",       desc: "حماية صورة الغروب 🖼️" },
        { cmd: "vx",       desc: "حماية اسم الغروب 📛" },
        { cmd: "rn",       desc: "إعادة الانضمام ♻️" },
        { cmd: "sd",       desc: "تكرار رسالة 🔁" },
        { cmd: "sr",       desc: "تكرار مجدول ⏰" },
        { cmd: "autoReact",desc: "تفاعل تلقائي 😄" },
        { cmd: "res",      desc: "إعادة تشغيل البوت 🔄" },
        { cmd: "off",      desc: "إيقاف البوت ⛔" },
        { cmd: "appstate", desc: "تحديث الجلسة 🔑" },
        { cmd: "koi",      desc: "صنع أمر 🛠️" },
        { cmd: "قوة",      desc: "محرر الكود 💻" },
        { cmd: "kp",       desc: "عرض ملفات الأوامر 📂" },
        { cmd: "oi",       desc: "تعديل الأوامر ✏️" },
    ];

    let text = "";
    text += `╔══════════════════════╗\n`;
    text += `║   🤖  Van Sama 👑   ║\n`;
    text += `║    ─ القائمة 2 ─    ║\n`;
    text += `╚══════════════════════╝\n\n`;

    adminCommands.forEach((item, i) => {
        text += `${i + 1}. ${p}${item.cmd}  —  ${item.desc}\n`;
    });

    text += `\n━━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `البادئة: ${p}\n`;
    text += `للقائمة الأولى: ${p}menu`;

    const gifPath = path.join(process.cwd(), "attached_assets", "mkaraya💌(GIF)_1776709844047.gif");

    if (fs.existsSync(gifPath)) {
        return api.sendMessage(
            { body: text, attachment: [fs.createReadStream(gifPath)] },
            threadID, messageID
        );
    }
    return api.sendMessage(text, threadID, messageID);
};

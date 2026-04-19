module.exports.config = {
    name: "menu",
    version: "5.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "Show available commands",
    commandCategory: "Info",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const p = global.config.PREFIX || "|";

    const stopTyping = api.sendTypingIndicator(threadID, () => {});
    await new Promise(r => setTimeout(r, 1500));
    try { if (stopTyping) stopTyping(); } catch {}

    const menuText = `╔══════════════════════╗
║   🤖  Van Sama 👑   ║
╚══════════════════════╝

🔧 【 إدارة المجموعة 】
${p}nk [اسم] / ${p}nk off — قفل النكنيم
${p}vx [اسم] / ${p}vx off — قفل اسم المجموعة
${p}lock on/off — قفل البوت
${p}kick — طرد عضو (رد)
${p}admin — ترقية لأدمن (رد)
${p}re — إزالة أدمن (رد)
${p}ki — خروج من هذه المجموعة
${p}km — خروج من كل المجموعات
${p}ad — إضافة أدمن بوت (رد)
${p}adduser [رابط/UID] — إضافة عضو

👤 【 أعضاء 】
${p}rn off — إيقاف الريجوين
${p}rn on — تفعيل الريجوين

📸 【 صور وميديا 】
${p}pr — صورة البروفايل بجودة عالية (رد)
${p}hd — تحسين جودة الصورة (رد)

🔁 【 تكرار تلقائي 】
${p}sr [ثواني] [رسالة] / ${p}sr off — تكرار رسالة
${p}sd [ثواني] — تكرار صورة/رسالة (رد) / ${p}sd off

🤖 【 الذكاء الاصطناعي 】
${p}ai [سؤال] — اسأل البوت

ℹ️ 【 معلومات 】
${p}id — معرفات المجموعة والمستخدم
${p}up — مدة تشغيل البوت
${p}menu — هذه القائمة

━━━━━━━━━━━━━━━━━━━━━━━━
𝑽𝒂𝒏 𝑺𝒂𝒎𝒂 👑`;

    api.sendMessage(menuText, threadID, messageID);
};

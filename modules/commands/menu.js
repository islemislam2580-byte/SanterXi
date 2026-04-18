module.exports.config = {
    name: "menu",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "عرض قائمة الأوامر المتاحة",
    commandCategory: "عام",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;
    const prefix = global.config.PREFIX || "|";
    const botName = global.config.BOTNAME || "Van";
    const devName = global.config.AMDIN_NAME || "Santer";

    const menuText = `╔══════════════════╗
║   🤖 بوت ${botName}   ║
║  المطور: ${devName}  ║
╚══════════════════╝

📋 قائمة الأوامر:

🔧 【 إدارة المجموعة 】
${prefix}setall [اسم] — تعيين كنية لجميع الأعضاء وتفعيل الحماية
${prefix}nk [اسم] [ثواني] — حماية الكنيات مع تأخير الإعادة
${prefix}nk off — إيقاف حماية الكنيات
${prefix}vx [اسم] [ثواني] — حماية اسم المجموعة مع تأخير
${prefix}vx off — إيقاف حماية الاسم
${prefix}lock on — قفل البوت للأدمن فقط
${prefix}lock off — فتح البوت للجميع
${prefix}id — إرسال معرّف المجموعة

👥 【 إدارة الأعضاء 】
${prefix}adduser [رابط/uid] — إضافة عضو للمجموعة
${prefix}ad — (رد على رسالة) إضافة عضو كأدمن للبوت
${prefix}ad re — (رد على رسالة) سحب صلاحيات الأدمن

🎵 【 وسائط 】
${prefix}ol [اسم الأغنية] — البحث عن أغنية وإرسالها صوتاً
${prefix}hd — (رد على صورة) تحسين جودة الصورة

🤖 【 ذكاء اصطناعي 】
${prefix}ai [سؤال] — الإجابة على أسئلتك

📢 【 إشعارات 】
${prefix}sr [ثواني] [رسالة] — تكرار رسالة بشكل دوري
${prefix}sr off — إيقاف التكرار

━━━━━━━━━━━━━━━━━━━━
البادئة: ${prefix} | الاسم: ${botName}`;

    api.sendMessage(menuText, threadID, messageID);
};

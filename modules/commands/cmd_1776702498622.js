module.exports.config = {
    name: "مونستر",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "تغيير اسم الكنية للمستخدم إلى مونستر",
    commandCategory: "أدوات",
    usages: ".مونستر",
    cooldowns: 5
};
const axios = require('axios');

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    try {
        const quote = await axios.get('https://api.quotable.io/random');
        const message = `🤖 اسمك الآن: مونستر\n\n"${quote.data.content}" – ${quote.data.author}`;
        api.sendMessage(message, threadID, messageID);
    } catch (error) {
        api.sendMessage("خطأ في التنفيذ! الرجاء المحاولة لاحقًا.", threadID, messageID);
    }
};
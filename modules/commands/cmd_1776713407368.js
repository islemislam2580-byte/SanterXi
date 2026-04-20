module.exports.config = {
    name: "وقت",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "يظهر الوقت الحالي",
    commandCategory: "أدوات",
    usages: "[وقت]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const axios = require('axios');
    try {
        const res = await axios.get('https://worldtimeapi.org/api/timezone/Asia/Riyadh');
        const datetime = res.data.datetime;
        api.sendMessage(`⏰ الوقت الحالي: ${datetime}`, threadID, messageID);
    } catch (err) {
        api.sendMessage("❌ فشل في الحصول على الوقت. حاول مرة أخرى لاحقاً.", threadID, messageID);
    }
};
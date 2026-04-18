const axios = require("axios");

module.exports.config = {
    name: "ai",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "ذكاء اصطناعي يجيب على أسئلتك",
    commandCategory: "ذكاء اصطناعي",
    usages: "[سؤالك]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const question = args.join(" ");

    if (!question) return api.sendMessage("❌ اكتب سؤالك بعد الأمر\nمثال: |ai ما هو الذكاء الاصطناعي؟", threadID, messageID);

    api.sendMessage("⏳ جاري التفكير...", threadID, async (err, info) => {
        try {
            const response = await axios.get(`https://api.simsimi.vn/v1/simsimiplus?text=${encodeURIComponent(question)}&lc=ar`, { timeout: 10000 });
            let answer = response.data?.success || null;

            if (!answer) {
                const r2 = await axios.get(`https://api.dreads.ir/gpt/?question=${encodeURIComponent(question)}`, { timeout: 10000 });
                answer = r2.data?.gpt || r2.data?.response || r2.data?.answer || r2.data?.result || null;
            }

            if (!answer) {
                const r3 = await axios.get(`https://api.popcat.xyz/chatbot?msg=${encodeURIComponent(question)}&owner=Van&botname=Van`, { timeout: 10000 });
                answer = r3.data?.response || null;
            }

            if (!answer) answer = "عذراً، لم أستطع الإجابة الآن. حاول مرة أخرى لاحقاً.";

            try { api.unsendMessage(info.messageID); } catch (e) {}
            api.sendMessage(`🤖 Van AI:\n\n${answer}`, threadID, messageID);
        } catch (e) {
            try { api.unsendMessage(info.messageID); } catch (err) {}
            api.sendMessage("❌ حدث خطأ أثناء الاتصال بالذكاء الاصطناعي. حاول مرة أخرى.", threadID, messageID);
        }
    });
};

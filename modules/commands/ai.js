const axios = require("axios");

module.exports.config = {
    name: "ai",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Van",
    description: "AI that answers in Arabic",
    commandCategory: "AI",
    usages: "[question]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const question = args.join(" ").trim();

    if (!question) return api.sendMessage("❌ اكتب سؤالك بعد الأمر.\nمثال: |ai ما هو الذكاء الاصطناعي؟", threadID, messageID);

    let answer = null;

    try {
        const systemPrompt = "أنت مساعد ذكاء اصطناعي اسمك Van. تجيب دائماً باللغة العربية فقط بشكل واضح ومختصر ومفيد.";
        const prompt = encodeURIComponent(question);
        const system = encodeURIComponent(systemPrompt);
        const r = await axios.get(
            `https://text.pollinations.ai/${prompt}?model=openai&system=${system}&private=true`,
            { timeout: 20000, responseType: "text" }
        );
        const text = typeof r.data === "string" ? r.data.trim() : JSON.stringify(r.data);
        if (text && text.length > 2) answer = text;
    } catch {}

    if (!answer) {
        try {
            const r2 = await axios.get(
                `https://api.simsimi.vn/v1/simsimiplus?text=${encodeURIComponent(question)}&lc=ar`,
                { timeout: 10000 }
            );
            answer = r2.data?.success || null;
        } catch {}
    }

    if (!answer) {
        try {
            const r3 = await axios.get(
                `https://api.popcat.xyz/chatbot?msg=${encodeURIComponent(question)}&owner=Van&botname=Van`,
                { timeout: 10000 }
            );
            answer = r3.data?.response || null;
        } catch {}
    }

    if (!answer) answer = "عذراً، لم أتمكن من الإجابة الآن. حاول مرة أخرى لاحقاً.";

    api.sendMessage(`🤖 Van AI:\n\n${answer}`, threadID, messageID);
};

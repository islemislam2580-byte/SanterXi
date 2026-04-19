const axios = require("axios");
const fs = require("fs");
const path = require("path");

const pendingCodes = new Map();

module.exports.config = {
    name: "koi",
    version: "1.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "يصنع أمر بوت من الشرح، أو يُنشئ ملف الأمر عند الرد بـ ye",
    commandCategory: "Dev",
    usages: "[شرح الأمر] | رد على كود بـ ye",
    cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;

    if (args[0] && args[0].toLowerCase() === "ye") {
        const reply = event.messageReply;
        if (!reply || !reply.body) {
            return api.sendMessage("❌ رد على رسالة تحتوي على كود الأمر وقل: |koi ye", threadID, messageID);
        }

        const codeText = reply.body;
        const nameMatch = codeText.match(/name:\s*["']?(\w+)["']?/i) || codeText.match(/module\.exports\.config\s*=[\s\S]*?name:\s*["']?(\w+)["']?/i);
        const commandName = nameMatch ? nameMatch[1] : `cmd_${Date.now()}`;

        const filePath = path.join(__dirname, `${commandName}.js`);

        if (fs.existsSync(filePath)) {
            return api.sendMessage(`⚠️ الأمر "${commandName}" موجود بالفعل. اختر اسماً مختلفاً.`, threadID, messageID);
        }

        try {
            fs.writeFileSync(filePath, codeText, "utf-8");
            return api.sendMessage(`✅ تم إنشاء ملف الأمر: ${commandName}.js\nأعد تشغيل البوت لتفعيله.`, threadID, messageID);
        } catch (e) {
            return api.sendMessage("❌ فشل إنشاء الملف: " + e.message, threadID, messageID);
        }
    }

    const description = args.join(" ").trim();
    if (!description) {
        return api.sendMessage(
            "❌ اشرح الأمر الذي تريده:\nمثال: |koi أمر يرسل صورة عشوائية\n\nأو رد على كود وقول: |koi ye لإنشاء ملف الأمر",
            threadID, messageID
        );
    }

    await api.sendMessage("⏳ جاري بناء الأمر...", threadID, messageID);

    const systemPrompt = `أنت مبرمج متخصص في بناء أوامر لبوت ماسنجر يعمل على إطار عمل Mirai (Node.js).
بنية الملف الصحيحة:
module.exports.config = {
    name: "اسم_الأمر",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "وصف",
    commandCategory: "أدوات",
    usages: "[الاستخدام]",
    cooldowns: 5
};
module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    // الكود هنا
};

قواعد:
- الكود يجب أن يعمل مع Node.js و require()
- استخدم axios للطلبات الخارجية
- أرسل رسائل خطأ واضحة بالعربية
- أعط كود كامل وجاهز للنسخ فقط بدون شرح إضافي خارج الكود`;

    let code = null;

    try {
        const prompt = encodeURIComponent(`اصنع أمر بوت ماسنجر: ${description}`);
        const system = encodeURIComponent(systemPrompt);
        const r = await axios.get(
            `https://text.pollinations.ai/${prompt}?model=openai&system=${system}&private=true`,
            { timeout: 30000, responseType: "text" }
        );
        let text = typeof r.data === "string" ? r.data.trim() : JSON.stringify(r.data);
        const codeBlock = text.match(/```(?:javascript|js)?\n?([\s\S]+?)```/);
        if (codeBlock) text = codeBlock[1].trim();
        if (text && text.includes("module.exports")) code = text;
    } catch {}

    if (!code) {
        return api.sendMessage("❌ فشل توليد الكود. حاول مرة أخرى.", threadID, messageID);
    }

    api.sendMessage(
        `✅ تم بناء الأمر:\n\n${code}\n\n─────────────────\nرد على هذه الرسالة بـ |koi ye لإنشاء الملف تلقائياً.`,
        threadID, messageID
    );
};

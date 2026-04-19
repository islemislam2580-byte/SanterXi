const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "koi",
    version: "2.0.0",
    hasPermssion: 1,
    credits: "Santer",
    description: "يصنع أمر بوت من الشرح | koi ye لإنشاء ملف | koi de [اسم] لحذف ملف",
    commandCategory: "Dev",
    usages: "[شرح] | ye | de [اسم الملف]",
    cooldowns: 10
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const sub = (args[0] || "").toLowerCase();

    if (sub === "de") {
        const fileName = args[1] ? args[1].replace(/\.js$/, "") : null;
        if (!fileName) return api.sendMessage("❌ اكتب اسم الملف المراد حذفه.\nمثال: |koi de mycommand", threadID, messageID);

        const filePath = path.join(__dirname, `${fileName}.js`);
        if (!fs.existsSync(filePath)) {
            return api.sendMessage(`❌ الملف "${fileName}.js" غير موجود.`, threadID, messageID);
        }

        const protectedFiles = ["koi", "pi", "vx", "nk", "hd", "admin", "kick", "add", "kopl", "projict", "menu", "ai", "id"];
        if (protectedFiles.includes(fileName)) {
            return api.sendMessage(`❌ لا يمكن حذف الأمر "${fileName}" لأنه محمي.`, threadID, messageID);
        }

        try {
            fs.unlinkSync(filePath);
            return api.sendMessage(`✅ تم حذف ملف الأمر: ${fileName}.js`, threadID, messageID);
        } catch (e) {
            return api.sendMessage("❌ فشل حذف الملف: " + e.message, threadID, messageID);
        }
    }

    if (sub === "ye") {
        const reply = event.messageReply;
        if (!reply || !reply.body) {
            return api.sendMessage("❌ رد على رسالة تحتوي على كود الأمر وقل: |koi ye", threadID, messageID);
        }

        let codeText = reply.body.trim();
        const codeBlock = codeText.match(/```(?:javascript|js)?\n?([\s\S]+?)```/);
        if (codeBlock) codeText = codeBlock[1].trim();

        const nameMatch = codeText.match(/name:\s*["'](\w+)["']/);
        const commandName = nameMatch ? nameMatch[1] : `cmd_${Date.now()}`;
        const filePath = path.join(__dirname, `${commandName}.js`);

        if (fs.existsSync(filePath)) {
            return api.sendMessage(`⚠️ الأمر "${commandName}" موجود بالفعل.`, threadID, messageID);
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
            "❌ الاستخدام:\n|koi [شرح الأمر] — لبناء كود الأمر\n|koi ye — رد على كود لإنشاء ملفه\n|koi de [اسم] — لحذف ملف أمر",
            threadID, messageID
        );
    }

    api.sendMessage("⏳ جاري بناء الأمر...", threadID, messageID);

    const systemPrompt = `أنت مبرمج متخصص في بناء أوامر لبوت ماسنجر يعمل على إطار عمل Mirai (Node.js).
اكتب الكود فقط بدون أي شرح أو نص خارج الكود. البنية المطلوبة:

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

قواعد مهمة:
- استخدم require() فقط
- استخدم axios للطلبات الخارجية
- أرسل رسائل خطأ بالعربية
- لا تضع أي نص خارج كود JavaScript`;

    let code = null;

    try {
        const r = await axios.post(
            "https://text.pollinations.ai/",
            {
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: `اصنع أمر بوت ماسنجر: ${description}` }
                ],
                model: "openai",
                private: true
            },
            { timeout: 30000, headers: { "Content-Type": "application/json" } }
        );
        let text = "";
        if (r.data && r.data.choices && r.data.choices[0]) {
            text = r.data.choices[0].message.content.trim();
        } else if (typeof r.data === "string") {
            text = r.data.trim();
        }
        const block = text.match(/```(?:javascript|js)?\n?([\s\S]+?)```/);
        if (block) text = block[1].trim();
        if (text && text.includes("module.exports")) code = text;
    } catch {}

    if (!code) {
        try {
            const prompt = encodeURIComponent(`اصنع أمر بوت ماسنجر Mirai Node.js فقط الكود: ${description}`);
            const system = encodeURIComponent(systemPrompt);
            const r2 = await axios.get(
                `https://text.pollinations.ai/${prompt}?model=openai&system=${system}&private=true`,
                { timeout: 25000, responseType: "text" }
            );
            let text = typeof r2.data === "string" ? r2.data.trim() : "";
            const block = text.match(/```(?:javascript|js)?\n?([\s\S]+?)```/);
            if (block) text = block[1].trim();
            if (text && text.includes("module.exports")) code = text;
        } catch {}
    }

    if (!code) {
        return api.sendMessage("❌ فشل توليد الكود. حاول مرة أخرى.", threadID, messageID);
    }

    api.sendMessage(
        `✅ تم بناء الأمر:\n\`\`\`\n${code}\n\`\`\`\n─────────────────\nرد على هذه الرسالة بـ |koi ye لإنشاء الملف تلقائياً.`,
        threadID, messageID
    );
};

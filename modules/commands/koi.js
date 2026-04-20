const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports.config = {
    name: "koi",
    version: "3.0.0",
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
        if (!fileName) return api.sendMessage("❌ اكتب اسم الملف المراد حذفه.\nمثال: /koi de mycommand", threadID, messageID);

        const filePath = path.join(__dirname, `${fileName}.js`);
        if (!fs.existsSync(filePath)) {
            return api.sendMessage(`❌ الملف "${fileName}.js" غير موجود.`, threadID, messageID);
        }

        const protectedFiles = ["koi", "pi", "vx", "nk", "hd", "admin", "kick", "add", "kopl", "projict", "menu", "ai", "id", "re", "off", "oi"];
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
            return api.sendMessage("❌ رد على رسالة تحتوي على كود الأمر وقل: /koi ye", threadID, messageID);
        }

        let codeText = reply.body.trim();
        const codeBlock = codeText.match(/```(?:javascript|js)?\n?([\s\S]+?)```/s);
        if (codeBlock) codeText = codeBlock[1].trim();

        if (!codeText.includes("module.exports.config") || !codeText.includes("module.exports.run")) {
            return api.sendMessage("❌ الكود لا يحتوي على البنية الصحيحة لأمر بوت ماسنجر.", threadID, messageID);
        }

        const nameMatch = codeText.match(/name:\s*["'](\w+)["']/);
        const commandName = nameMatch ? nameMatch[1] : `cmd_${Date.now()}`;
        const filePath = path.join(__dirname, `${commandName}.js`);

        if (fs.existsSync(filePath)) {
            return api.sendMessage(`⚠️ الأمر "${commandName}" موجود بالفعل. احذفه أولاً بـ /koi de ${commandName}`, threadID, messageID);
        }

        try {
            fs.writeFileSync(filePath, codeText, "utf-8");
            return api.sendMessage(`✅ تم إنشاء ملف الأمر: ${commandName}.js\n📌 استخدم /re لإعادة تشغيل البوت وتفعيله.`, threadID, messageID);
        } catch (e) {
            return api.sendMessage("❌ فشل إنشاء الملف: " + e.message, threadID, messageID);
        }
    }

    const description = args.join(" ").trim();
    if (!description) {
        return api.sendMessage(
            "📖 طريقة استخدام koi:\n\n/koi [شرح الأمر] — لبناء كود الأمر تلقائياً\n/koi ye — رد على كود لحفظه كملف\n/koi de [اسم] — لحذف ملف أمر\n\nمثال: /koi اصنع أمر يعطي معلومات عن المستخدم",
            threadID, messageID
        );
    }

    api.sendMessage("⏳ جاري بناء الأمر بدقة عالية...", threadID, messageID);

    const systemPrompt = `أنت خبير متخصص في بناء أوامر لبوت ماسنجر يعمل على إطار Mirai (Node.js).
مهمتك: كتابة كود JavaScript كامل وصحيح 100% يعمل فوراً بدون أي أخطاء.

═══════════════════════════════
البنية الإلزامية لكل أمر:
═══════════════════════════════
module.exports.config = {
    name: "اسم_الأمر",        // بالإنجليزية صغير بدون مسافات
    version: "1.0.0",
    hasPermssion: 0,           // 0=الكل | 1=أدمن جروب | 2=أدمن بوت
    credits: "Santer",
    description: "وصف الأمر",
    commandCategory: "أدوات",
    usages: "[المدخل]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Users, Threads }) {
    const { threadID, messageID, senderID } = event;
    // الكود هنا
};

═══════════════════════════════
قواعد صارمة يجب اتباعها:
═══════════════════════════════
1. اكتب الكود فقط — لا تضع أي شرح أو نص خارج الكود أبداً
2. لا تستخدم import/export — استخدم require() فقط
3. استخدم axios لجميع الطلبات الخارجية (HTTP GET/POST)
4. ضع try/catch لكل عملية قد تفشل
5. أرسل رسائل الخطأ بالعربية دائماً
6. لا تضع كود داخل setInterval بدون return واضح
7. إذا كان الأمر يحتاج صور: استخدم { attachment: stream } مع fs.createReadStream()
8. تأكد أن الكود يعمل في Node.js v16+
9. اسم الأمر في config.name يجب أن يكون بالإنجليزية فقط
10. لا تستخدم import() الديناميكية

═══════════════════════════════
المتغيرات المتاحة في run():
═══════════════════════════════
- api: واجهة ماسنجر (sendMessage, sendReaction, setTitle...)
- event: { threadID, messageID, senderID, body, logMessageData }
- args: مصفوفة الكلمات بعد اسم الأمر
- Users: قاعدة بيانات المستخدمين
- Threads: قاعدة بيانات الجروبات
- global.data: بيانات عامة للبوت

═══════════════════════════════
أمثلة لـ api الصحيحة:
═══════════════════════════════
api.sendMessage("نص", threadID, messageID)
api.sendMessage({ body: "نص", attachment: [stream] }, threadID)
api.sendMessage({ body: "نص", mentions: [{ tag: "اسم", id: "uid" }] }, threadID)
api.setMessageReaction("👍", messageID, () => {}, true)`;

    let code = null;

    const tryGetCode = (text) => {
        if (!text || typeof text !== "string") return null;
        text = text.trim();
        const block = text.match(/```(?:javascript|js)?\n?([\s\S]+?)```/s);
        if (block) text = block[1].trim();
        if (text.includes("module.exports.config") && text.includes("module.exports.run")) return text;
        return null;
    };

    try {
        const r = await axios.post(
            "https://text.pollinations.ai/",
            {
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: `اصنع أمر بوت ماسنجر Mirai Node.js يقوم بـ: ${description}\nاكتب الكود الكامل فقط بدون أي شرح.` }
                ],
                model: "openai-large",
                private: true,
                seed: 42
            },
            { timeout: 40000, headers: { "Content-Type": "application/json" } }
        );
        const raw = r.data?.choices?.[0]?.message?.content || (typeof r.data === "string" ? r.data : "");
        code = tryGetCode(raw);
    } catch {}

    if (!code) {
        try {
            const prompt = encodeURIComponent(`اصنع أمر بوت ماسنجر Mirai Node.js كامل يقوم بـ: ${description}. اكتب الكود فقط بدون شرح.`);
            const system = encodeURIComponent(systemPrompt);
            const r2 = await axios.get(
                `https://text.pollinations.ai/${prompt}?model=openai-large&system=${system}&private=true&seed=42`,
                { timeout: 35000, responseType: "text" }
            );
            code = tryGetCode(typeof r2.data === "string" ? r2.data : "");
        } catch {}
    }

    if (!code) {
        try {
            const r3 = await axios.post(
                "https://text.pollinations.ai/",
                {
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: `اصنع أمر بوت ماسنجر: ${description}` }
                    ],
                    model: "mistral",
                    private: true
                },
                { timeout: 30000, headers: { "Content-Type": "application/json" } }
            );
            const raw3 = r3.data?.choices?.[0]?.message?.content || (typeof r3.data === "string" ? r3.data : "");
            code = tryGetCode(raw3);
        } catch {}
    }

    if (!code) {
        return api.sendMessage("❌ فشل توليد الكود. تحقق من الاتصال وحاول مجدداً.", threadID, messageID);
    }

    const nameMatch = code.match(/name:\s*["'](\w+)["']/);
    const cmdName = nameMatch ? nameMatch[1] : "unknown";

    api.sendMessage(
        `✅ تم بناء الأمر "${cmdName}" بنجاح:\n\`\`\`javascript\n${code}\n\`\`\`\n─────────────────\n💾 رد على هذه الرسالة بـ /koi ye لحفظ الملف تلقائياً.`,
        threadID, messageID
    );
};

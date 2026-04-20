module.exports.config = {
    name: "oi",
    version: "2.0.0",
    hasPermssion: 2,
    credits: "Santer",
    description: "إرسال قائمة ملفات الأوامر مع أرقام لاختيار ملف للتعديل أو عرض الكود.",
    commandCategory: "أدوات",
    usages: "[الاستخدام]",
    cooldowns: 5
};

const fs = require('fs');
const path = require('path');
const axios = require('axios');

function listCommandFiles() {
    return fs.readdirSync(__dirname)
        .filter(file => file.endsWith('.js'))
        .sort();
}

function safeFile(files, index) {
    const file = files[index - 1];
    if (!file) return null;
    const fp = path.join(__dirname, file);
    if (!fp.startsWith(__dirname)) return null;
    return { file, fp };
}

async function getReplyText(event) {
    if (event.body && event.body.trim()) return event.body;
    const attachment = (event.attachments || [])[0];
    if (attachment && attachment.url) {
        const res = await axios.get(attachment.url, { timeout: 20000, responseType: "text" });
        return typeof res.data === "string" ? res.data : JSON.stringify(res.data, null, 2);
    }
    return "";
}

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    
    try {
        const files = listCommandFiles();
        
        if (files.length === 0) {
            return api.sendMessage("لا توجد ملفات أوامر في هذا المجلد.", threadID, messageID);
        }
        
        let listMessage = "📁 قائمة ملفات الأوامر:\n";
        files.forEach((file, idx) => {
            listMessage += `${idx + 1}. ${file}\n`;
        });
        listMessage += "\nرد على هذه الرسالة بـ:\n";
        listMessage += "رقم الملف لإخراجه كملف\n";
        listMessage += "كود 2 لعرض/إخراج كود الملف\n";
        listMessage += "عدل 2 ثم أرسل الكود الجديد في الرد التالي";
        
        return api.sendMessage(listMessage, threadID, (err, info) => {
            if (!err && info) global.client.handleReply.push({
                name: module.exports.config.name,
                messageID: info.messageID,
                author: event.senderID,
                type: "menu",
                files
            });
        }, messageID);
    } catch (err) {
        return api.sendMessage("حدث خطأ أثناء جلب ملفات الأوامر.", threadID, messageID);
    }
};

module.exports.handleReply = async function ({ api, event, handleReply }) {
    const { threadID, messageID, senderID, body } = event;
    if (String(senderID) !== String(handleReply.author)) return;

    const text = (body || "").trim();

    if (handleReply.type === "edit") {
        try {
            const content = await getReplyText(event);
            if (!content) return api.sendMessage("❌ أرسل الكود الجديد كنص أو كملف.", threadID, messageID);
            fs.writeFileSync(handleReply.fp, content, "utf-8");
            return api.sendMessage(`✅ تم تعديل ${handleReply.file}`, threadID, messageID);
        } catch (e) {
            return api.sendMessage("❌ فشل تعديل الملف: " + (e.message || e), threadID, messageID);
        }
    }

    const files = handleReply.files || listCommandFiles();
    const match = text.match(/^(كود|code|عدل|edit)?\s*(\d+)$/i);
    if (!match) return api.sendMessage("❌ استخدم رقم، أو كود رقم، أو عدل رقم.", threadID, messageID);

    const action = (match[1] || "file").toLowerCase();
    const selected = safeFile(files, Number(match[2]));
    if (!selected) return api.sendMessage("❌ رقم الملف غير صحيح.", threadID, messageID);

    if (action === "عدل" || action === "edit") {
        return api.sendMessage(`أرسل الكود الجديد لملف ${selected.file} الآن.`, threadID, (err, info) => {
            if (!err && info) global.client.handleReply.push({
                name: module.exports.config.name,
                messageID: info.messageID,
                author: senderID,
                type: "edit",
                file: selected.file,
                fp: selected.fp
            });
        }, messageID);
    }

    if (action === "كود" || action === "code") {
        const code = fs.readFileSync(selected.fp, "utf-8");
        const tmp = path.join(__dirname, "data", `code_${selected.file}.txt`);
        try { if (!fs.existsSync(path.dirname(tmp))) fs.mkdirSync(path.dirname(tmp), { recursive: true }); } catch {}
        fs.writeFileSync(tmp, code, "utf-8");
        return api.sendMessage({
            body: `📄 كود ${selected.file}`,
            attachment: [fs.createReadStream(tmp)]
        }, threadID, () => setTimeout(() => { try { fs.unlinkSync(tmp); } catch {} }, 10000), messageID);
    }

    return api.sendMessage({
        body: `📤 ${selected.file}`,
        attachment: [fs.createReadStream(selected.fp)]
    }, threadID, messageID);
};
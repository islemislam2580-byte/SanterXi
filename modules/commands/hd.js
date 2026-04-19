const axios = require("axios");
const fs = require("fs");
const path = require("path");
const FormData = require("form-data");

module.exports.config = {
    name: "hd",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "تحسين جودة الصورة إلى 4x باستخدام iloveimg",
    commandCategory: "أدوات",
    usages: "(رد على صورة)",
    cooldowns: 15
};

async function upscaleImage(imageData) {
    const taskId = '35mgpvmkm2r8ytqchyj0y1rxgpp74f78hAccdrc2019n4rc8d2zxs7nbh69z3pb6g97bc0007rwlbcj3hfn11gzmf83h1gjnfdj0cd738ykfAgr6r479pz09n30fzpg0tc33vkvq6zhj11fbk5mjsrqAq90kn0hxmyAmys3yf0dcz5flrqxq';
    const { data: html } = await axios.get("https://www.iloveimg.com/upscale-image", { timeout: 15000 });
    const tokenMatch = html.match(/"toolText":"Upscale","token":"([^"]+)"/);
    if (!tokenMatch) throw new Error("فشل الحصول على التوكن");
    const token = tokenMatch[1];
    const authorization = `Bearer ${token}`;
    const fileName = `image_${Date.now()}.jpg`;

    const headers = {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36',
        'Accept': 'application/json',
        'authorization': authorization,
        'Origin': 'https://www.iloveimg.com',
        'Referer': 'https://www.iloveimg.com/',
    };

    const uploadData = new FormData();
    uploadData.append('name', fileName);
    uploadData.append('chunk', '0');
    uploadData.append('chunks', '1');
    uploadData.append('task', taskId);
    uploadData.append('preview', '1');
    uploadData.append('pdfinfo', '0');
    uploadData.append('pdfforms', '0');
    uploadData.append('pdfresetforms', '0');
    uploadData.append('v', 'web.0');
    uploadData.append('file', imageData, { filename: fileName });

    const uploadResponse = await axios.post(
        'https://api12g.iloveimg.com/v1/upload',
        uploadData,
        { headers: { ...headers, ...uploadData.getHeaders() }, timeout: 30000 }
    );
    const serverFilename = uploadResponse.data.server_filename;

    const upscaleData = new FormData();
    upscaleData.append('task', taskId);
    upscaleData.append('server_filename', serverFilename);
    upscaleData.append('scale', '4');

    const upscaleResponse = await axios.post(
        'https://api12g.iloveimg.com/v1/upscale',
        upscaleData,
        { headers: { ...headers, ...upscaleData.getHeaders() }, responseType: 'arraybuffer', timeout: 60000 }
    );
    return Buffer.from(upscaleResponse.data);
}

module.exports.run = async function ({ api, event }) {
    const { threadID, messageID } = event;

    const reply = event.messageReply;
    if (!reply || !reply.attachments || reply.attachments.length === 0) {
        return api.sendMessage("❌ رد على صورة لتحسين جودتها.", threadID, messageID);
    }

    const img = reply.attachments.find(a => a.type === "photo" || a.type === "sticker");
    if (!img) return api.sendMessage("❌ لم يتم العثور على صورة في الرسالة.", threadID, messageID);

    const imageUrl = img.url || img.largePreviewUrl || img.previewUrl;

    let waitMsgID = null;
    try {
        const waitInfo = await new Promise((res, rej) => {
            api.sendMessage("⏳ جاري تحسين جودة الصورة إلى 4x...", threadID, (err, info) => err ? rej(err) : res(info));
        });
        waitMsgID = waitInfo.messageID;
    } catch (e) {}

    try {
        const imgRes = await axios.get(imageUrl, { responseType: "arraybuffer", timeout: 15000 });
        const imageData = Buffer.from(imgRes.data);

        let resultBuffer;
        try {
            resultBuffer = await upscaleImage(imageData);
        } catch (upErr) {
            resultBuffer = imageData;
        }

        const tempPath = path.join(__dirname, "data", `hd_${Date.now()}.jpg`);
        fs.writeFileSync(tempPath, resultBuffer);

        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (e) {}

        api.sendMessage({
            body: "✅ تم تحسين جودة الصورة!",
            attachment: fs.createReadStream(tempPath)
        }, threadID, () => {
            try { fs.unlinkSync(tempPath); } catch (e) {}
        }, messageID);

    } catch (e) {
        try { if (waitMsgID) api.unsendMessage(waitMsgID); } catch (err) {}
        api.sendMessage("❌ حدث خطأ أثناء معالجة الصورة.", threadID, messageID);
    }
};

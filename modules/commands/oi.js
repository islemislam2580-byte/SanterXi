module.exports.config = {
    name: "oi",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Santer",
    description: "إرسال قائمة ملفات الأوامر مع أرقام لاختيار ملف للتعديل أو عرض الكود.",
    commandCategory: "أدوات",
    usages: "[الاستخدام]",
    cooldowns: 5
};

const fs = require('fs');
const path = require('path');
const axios = require('axios');

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    
    try {
        const commandDir = __dirname;
        const files = fs.readdirSync(commandDir)
            .filter(file => file.endsWith('.js') && file !== path.basename(__filename));
        
        if (files.length === 0) {
            return api.sendMessage("لا توجد ملفات أوامر في هذا المجلد.", threadID, messageID);
        }
        
        let listMessage = "📁 قائمة ملفات الأوامر:\n";
        files.forEach((file, idx) => {
            listMessage += `${idx + 1}. ${file}\n`;
        });
        listMessage += "\n📤 اختر رقم الملف لتعديله أو أرسل \"كود\" متبوعًا برقم الملف لعرض الكود داخل الرسالة.\n";
        listMessage += "مثال: 3 أو كود 2";
        
        return api.sendMessage(listMessage, threadID, messageID);
    } catch (err) {
        return api.sendMessage("حدث خطأ أثناء جلب ملفات الأوامر.", threadID, messageID);
    }
};
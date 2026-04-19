/* eslint-disable no-self-assign */
/* eslint-disable linebreak-style */
const get = require('lodash/get');
const set = require('lodash/set');
const fs = require('fs-extra');
const path = require('path');

const dbDir = process.cwd() + '/Horizon_Database';
const dbFile = dbDir + '/SyntheticDatabase.json';

if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    fs.writeFileSync(dbDir + '/A_README.md', 'This folder is used to store data.', 'utf8');
}
if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, '{}', 'utf8');
}

function readDB() {
    try { return JSON.parse(fs.readFileSync(dbFile, 'utf8')); } catch { return {}; }
}

function writeDB(data) {
    try { fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8'); } catch {}
}

function Lset(key, value) {
    if (!key) throw new TypeError("No key specified.");
    const db = readDB();
    set(db, key, value);
    writeDB(db);
    return value;
}

function Lget(key) {
    if (!key) throw new TypeError("No key specified.");
    const db = readDB();
    return get(db, key, null);
}

function Lhas(key) {
    if (!key) throw new TypeError("No key specified.");
    const db = readDB();
    return get(db, key) !== undefined;
}

function Lremove(key) {
    if (!key) throw new TypeError("No key specified.");
    const db = readDB();
    const unset = require('lodash/unset');
    unset(db, key);
    writeDB(db);
    return true;
}

function LremoveMultiple(keys) {
    if (!keys) throw new TypeError("No key specified.");
    try {
        const db = readDB();
        const unset = require('lodash/unset');
        for (let k of keys) unset(db, k);
        writeDB(db);
        return true;
    } catch { return false; }
}

function Llist() {
    const db = readDB();
    return Object.keys(db).map(k => ({ ID: k, data: db[k] }));
}

function Replit_Set(key, value) {
    return Lset(key, value);
}

function Replit_Get(key) {
    return Lget(key);
}

function Replit_Has(key) {
    return Lhas(key);
}

function Replit_Remove(key) {
    return Lremove(key);
}

function Replit_RemoveMultiple(keys) {
    return LremoveMultiple(keys);
}

function Replit_List() {
    return Llist();
}

module.exports = function ChernobyL(Local) {
    return {
        set: Lset,
        get: Lget,
        has: Lhas,
        delete: Lremove,
        deleteMultiple: LremoveMultiple,
        list: Llist
    };
};

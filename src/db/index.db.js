const { Sequelize } = require('sequelize');
const { format } = require('sql-formatter');
const path = require('path');
const fs = require('fs');

const robustLogger = (dialect) => (sql) => {
    let query = sql;
    
    const colonIndex = sql.indexOf(':');
    if (colonIndex > -1) {

    query = sql.substring(colonIndex + 2);
    }

    try {
        console.log("\n" + "=".repeat(50));
        console.log("🚀 [SEQUELIZE QUERY]");
        console.log(format(query, { language: dialect }));
        console.log("=".repeat(50) + "\n");
    } catch (e) {
        console.log("\n" + "=".repeat(50));
        console.log(`🚀 [RAW QUERY (formatter failed: ${e.message})]`);
        console.log(query);
        console.log("=".repeat(50) + "\n");
    }
};

let sequelize;
if (process.env.DB_SQLITE === '1') {
    const dbFileName = process.env.DB_SQLITE_FILE || 'database.sqlite';
    const projectRoot = path.resolve(__dirname, '..', '..');
    const storagePath = path.resolve(projectRoot, dbFileName);
    const storageDir = path.dirname(storagePath);

    if (!fs.existsSync(storageDir)) {
        fs.mkdirSync(storageDir, { recursive: true });
    }

    sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: storagePath,
        logging: robustLogger('sqlite'), 
    });
} else {
    sequelize = new Sequelize({
        dialect: 'mysql',
        host: process.env.DB_HOST || 'localhost',
        username: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'abc@123',
        database: process.env.DB_NAME || 'dummycast',
        logging: robustLogger('mysql'),
    });
}

const connectInstance = async () => {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Database connection established successfully.');
    
        const syncStrategyEnv = (process.env.DB_SYNC_STRATEGY || 'none').toLowerCase();
        console.log('DB sync strategy:', syncStrategyEnv);

        if (sequelize.getDialect() === 'sqlite') {
            await sequelize.query('PRAGMA foreign_keys = ON;');
        }

        if (syncStrategyEnv === 'none') {
            console.log('Skipping model sync (DB_SYNC_STRATEGY=none).');
        } else {
            const syncOptions = syncStrategyEnv === 'force' ? { force: true } : { alter: true };
            console.log('Syncing database models with options:', syncOptions);
            await sequelize.sync(syncOptions);
            console.log('Database models synced successfully.');
        }
        return sequelize;

    } catch (error) {
        console.error('Database connection error:', error);
        throw error;
    }
};

module.exports = {
    connectInstance,
    sequelize
};
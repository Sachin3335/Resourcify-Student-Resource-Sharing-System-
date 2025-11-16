const { sequelize } = require('../db/index.db.js');

const shutServer = async (server, signal) => {
    console.log(`\n${signal} received. Starting graceful shutdown...`);
    
    try {
        // First close the server to stop accepting new connections
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((err) => {
                    if (err) {
                        console.error('Error closing server:', err);
                        reject(err);
                    } else {
                        console.log('Server closed successfully');
                        resolve();
                    }
                });
            });
        }

        // Then close the database connection
        if (sequelize) {
            await sequelize.close();
            console.log('Database connection closed successfully');
        }

        console.log('Graceful shutdown completed');
        process.exit(0);
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
}


module.exports = {
    shutServer
}
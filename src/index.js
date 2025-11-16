const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

// quick presence check (do not log secret values)
console.log('DB env loaded:', !!process.env.DB_USER, !!process.env.DB_PASSWORD, !!process.env.DB_NAME);
const { connectInstance } = require('./db/index.db.js');
const PORT = process.env.PORT;
const { app } = require('./app.js');
const { shutServer } = require('./utils/shutDown.js');

// Global reference to keep server alive
let server;

const startServer = async () => {
    try {
        // Connect to database first
        await connectInstance();
        
        // Create a Promise that resolves when the server starts
        await new Promise((resolve, reject) => {
            server = app.listen(PORT, () => {
                console.log(`Server is running on port: ${PORT}`);
                resolve();
            }).on('error', reject);
        });

        // Add a root route for basic health check
        app.get('/', (req, res) => {
            res.json({ status: 'Server is running' });
        });

        // Keep the process running
        process.stdin.resume();

        // Handle graceful shutdown
        process.on('SIGINT', () => {
            shutServer(server, 'SIGINT');
        });
        
        process.on('SIGTERM', () => {
            shutServer(server, 'SIGTERM');
        });

        // Handle unhandled errors
        process.on('uncaughtException', (error) => {
            console.error('Uncaught Exception:', error);
            shutServer(server, 'uncaughtException');
        });

        process.on('unhandledRejection', (reason, promise) => {
            console.error('Unhandled Rejection at:', promise, 'reason:', reason);
            shutServer(server, 'unhandledRejection');
        });

    } catch (error) {
        console.error('Failed to start server:', error);
        if (server) {
            server.close();
        }
        process.exit(1);
    }
};

// Start the server and handle any errors
startServer().catch(error => {
    console.error('Failed to start application:', error);
    process.exit(1);
});

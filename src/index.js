require('dotenv').config({
    path : '../.env'
});
const { connectInstance } = require('./db/index.db.js');
const PORT = process.env.PORT;
const { app } = require('./app.js');
const { shutServer } = require('./utils/shutDown.js');

try {
    let server;
    connectInstance()
        .then(()=>{
            server = app.listen(PORT, ()=>{
                console.log(`Server Is Running On The PORT : ${PORT}`);
            })
            console.log('Mongoose Connection SuccessFully...');
        })
        .catch((error)=>{
            console.log(`Error In Initiating : ${error.message}`);
            process.exit(1);
        })

    process
    .on('SIGINT', ()=>{
        shutServer(server, 'SIGINT');
    })
    .on('SIGTERM', ()=>{
        shutServer(server, 'SIGTERM');
    });
    
} catch (error) {
    throw new Error("Error Occured While Initiating Mongoose...");
}

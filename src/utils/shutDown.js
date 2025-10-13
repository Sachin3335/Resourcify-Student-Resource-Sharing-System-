const { mongoose } = require('../db/index.db.js');

const shutServer = async(server, signal)=>{
    try {
    
        console.log('---------------x---------------');

        await server.close(async()=>{

            await mongoose.connection.close(false);

            console.log('Server Shutting Down GraceFully...');

            process.exit(0);

        });

        console.log(`${signal} : Process Is Shutting Down...`);

    } catch (error) {

        console.log(`Error Occured While Shutting Down... : ${ error.message }`);

        process.exit(1);
    }
}


module.exports = {
    shutServer
}
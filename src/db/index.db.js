const mongoose = require('mongoose');
const URI = process.env.URI;

const connectInstance = async ()=>{
    try {
        
        console.log('Connecting Mongoose...');

        const mongoDBConnection = await mongoose.connect(`${URI}/dummyCast`);

        if(!mongoDBConnection){
            throw new Error("Error In Connecting Mongoose...");
        }

        return mongoDBConnection;

    } catch (error) {
        
        console.log(`Error Message : ${error.message}`);

        process.exit(1);

    }
}

module.exports = {
    connectInstance,
    mongoose
}
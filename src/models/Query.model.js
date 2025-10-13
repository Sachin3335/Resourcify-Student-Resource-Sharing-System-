const mongoose = require('mongoose');

const savefewQueryDetail = new mongoose.Schema({

    userName : {
        type : String,
        trime : true,
        index : true,
    },
    responseMsg : {
        type : String,
        trime : true,
        index : true,
    }
});

const userQuery = new mongoose.Schema(
    {
        userMessage : {
            type : String,
            trime : true,
            index : true,
        },
        response : [
            savefewQueryDetail
        ],
        userId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'User'
        },
        PostId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'UserSpecificPost'
        }
    },
    {
        timestamps : true
    }
)


const Query = mongoose.model('Query', userQuery);

module.exports = {
    Query
}
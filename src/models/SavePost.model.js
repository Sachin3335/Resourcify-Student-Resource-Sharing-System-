const mongoose = require('mongoose');

const savePost = new mongoose.Schema(
    {
        userId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'User'
        },
        savedPost : [{
            type : mongoose.Schema.Types.ObjectId,
            ref : 'UserSpecificPost'
        }],
        playListName : {
            type : String,
            index : true,
            trim : true,
            lowercase : true,
        }
    },
    {
        timestamps : true
    }
);

const PlayList = mongoose.model('PlayList', savePost);

module.exports = {
    PlayList
}
const mongoose = require('mongoose');

const userComment = new mongoose.Schema(
    {
        UserId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'User'
        },
        PostId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'UserSpecificPost'
        },
        comment : {
            type : String,
            trim : true,
            index : true
        }
    },
    {
        timestamps : true
    }
)

const userSpecifiedComment = mongoose.model('userSpecifiedComment', userComment);

module.exports = {
    userSpecifiedComment
}
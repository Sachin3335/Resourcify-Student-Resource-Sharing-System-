const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
        resourceLink : {
            type : String,
            trim : true
        },
        resourceType : {
            type : String,
            trim : true
        },
        publicId : {
            type : String,
            trim : true
        }
});


const postSchema = new mongoose.Schema(
    {
        UserId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'User'
        },
        upVotedBy : [{
            type : mongoose.Schema.Types.ObjectId,
            ref : 'User'
        }],
        semester : {
            type : String,
            index : true,
            trim : true,
            lowercase : true
        },
        subject : {
            type : String,
            index : true,
            trim : true,
            lowercase : true
        },
        branch : {
            type : String,
            index : true,
            trim : true,
            lowercase : true
        },
        postTopic : {
            type : String,
            required : true,
            trim : true,
            index : true
        },
        postDescription : {
            type : String,
            trim : true,
            index : true
        },
        mediaCont : [
            mediaSchema
        ]
    },
    {
        timestamps : true
    }
)

//Serching Tag For Any
//Topic In Result Return All Those Keyword 
//Contained in topicName and Description
postSchema.index({
    postTopic : 'text',
    postDescription : 'text',
})

//Arrange All The Post In Descreasing Order
postSchema.index({
    createdAt : -1
})

const userPost = mongoose.model('UserSpecificPost', postSchema);

module.exports = {
    userPost
}
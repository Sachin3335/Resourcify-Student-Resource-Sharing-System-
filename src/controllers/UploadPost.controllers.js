const { userPost } = require('../models/Post.model.js');
const { userSpecifiedComment } = require('../models/Comment.model.js');
const { Query } = require('../models/Query.model.js');
const { PlayList } = require('../models/SavePost.model.js');
const { asyncHandler } = require('../utils/asyncHandler.js');
const { userSubjectArchitecture } = require('../utils/userSubjectArchitecture.js');
const { UploadOnCloudinary, deleteUserFromCloudinary } = require('../utils/UploadOnCloudinary.js');

const formToUpload = asyncHandler(async (req, res)=>{

    return res
    .status(200)
    .render('uploadContent', {
        userSubjectArchitecture
    });
})

const uploadContent = asyncHandler(async (req, res)=>{

    const { postTopic, postDescription, branch, semester, subject } = req.body;

    if(
        [postDescription, postTopic, branch, semester, subject].some((field)=>{
            return field === '';
        })
    ){
        return res
        .status(400)
        .json({
            message : "No Feild Should Be Empty..."
        });
    }

    const files = req.files;

    if(files.length == 0){
        return res
        .status(400)
        .json({
            message : "No File Fetched..."
        });
    }

    try {
        const _id = req.user?._id;
    
        if(!_id){
            return res
            .status(401)
            .json({
                message : "Not Authorized To Post"
            })
        }

        const linkFromCloudinary = await UploadOnCloudinary(files);

        const mediaResponse = linkFromCloudinary.map((subObjmedia)=>({
                    resourceLink : subObjmedia.secure_url,
                    resourceType : subObjmedia.resource_type,
                    publicId : subObjmedia.public_id
        }));
    
        const savePreFinalizedData = new userPost({
            UserId : _id,
            postTopic : postTopic,
            postDescription : postDescription,
            mediaCont : mediaResponse,
            subject,
            semester,
            branch
        })
    
        const finalizedData = await savePreFinalizedData.save();
    
        return res
        .status(200)
        .json({
            message : "Detail Fetched SuccessFull...",
            data : finalizedData
        });
    } catch (error) {
        console.error("Error Message : ", error.message);
        return res
        .status(501)
        .json({
            message : "Error While Uploading Content..."
        });
    }
})

const showCommentUI = asyncHandler(async(req, res)=>{

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            "message" : "No PostId Fetched..."
        });
    };

    const showComment = await userSpecifiedComment
    .find({ PostId : postId })
    .sort({ createdAt : -1 })
    .populate('UserId', 'UserName')
    .exec();

    let _id = req.user?._id;

    if(!_id){
        _id = null;
    }

    return res
    .status(200)
    .render('comment', {
        _id : _id,
        postId : postId,
        showComment : showComment
    });
})

const getCommentOfPost = asyncHandler(async(req, res)=>{
    const { postId } = req.params;

    if(!postId){
        return res
        .status(401)
        .json({
            message : "No Post Can be Done without postId..."
        });
    };

    const id = req.user?._id;

    if(!id){
        return res
        .status(401)
        .json({
            "message" : "User WithOut UserId Cannot Comment..."
        });
    }

    const { userComment } = req.body;

    if(userComment.trim() == ''){
        return res
        .status(400)
        .json({
            "message" : "Empty Comment Is Not Allowed..."
        })
    };

    try {
        const saveUserComment = new userSpecifiedComment({
                UserId : id,
                PostId : postId,
                comment : userComment
        });
    
        const userCommentPostOnDB = await saveUserComment.save();
    
        if(!userCommentPostOnDB){
            return res
            .status(400)
            .json({
                "message" : "Internal Error May Be with DB..."
            });
        }
    
        return res
        .status(201)
        .redirect(`/api/v1/comment/${postId}`);
    } catch (error) {
        console.error("Error Message : ", error.message);
        return res
        .status(501)
        .json({
            "message " : "Error In Comment..."
        });
    }
});

const showAllQuery = asyncHandler(async(req, res)=>{
    
    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : "No Query for The Post"
        });
    };

    let id = req.user?._id;

    if(!id){
        return res
        .status(400)
        .json({
            'message' : 'Guest User Has Not UserId... You Are Not Permitted...'
        });
    };

    try {
        
        const showAllQueryPost = await Query
        .find({
            $and : [{
                PostId : postId
            }, {
                userId : id
            }]
        })
        .sort({ createdAt : -1})
        .populate('userId', 'UserName email')
        .populate('PostId', 'postTopic createdAt')
        .exec();

        if(!showAllQueryPost){
            return res
            .status(400)
            .json({
                'message' : 'No Data Fetched...'
            })
        }

        return res
        .status(200)
        .render('postQuery', {
            postId : postId,
            showAllQueryPost : showAllQueryPost
        });

    } catch (error) {
        console.error("Consoling Error ", error.message);
        return res
        .status(500)
        .json({
            'message' : 'Error Occured While Fetching Data From Query...'
        });
    }
})

const raiseQuery = asyncHandler(async(req, res)=>{

    const id = req.user?._id;

    if(!id){
        return res
        .status(400)
        .json({
            'message' : 'Id Not Fetched...'
        });
    };

    const { userMessage } = req.body;

    if(userMessage.trim() === ''){
        return res
        .status(400)
        .json({
            'message' : 'Should Be a Valid Query...'
        });
    };

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : 'Query For The SpecificPost...'
        });
    }

    try {
        
        const QueryMessage = new Query({
            userMessage : userMessage,
            userId : id,
            PostId : postId
        });

        const prcQueryMessage = await QueryMessage.save();

        if(!prcQueryMessage){
            return res
            .status(400)
            .json({
                'message' : 'Query Failed To Save In DB'
            });
        };

        return res
        .status(200)
        .json({
            'message' : 'Query Executed SuccessFull...'
        })

    } catch (error) {
        
        console.error("Error While Raise Query : ", error.message);

        return res
        .status(500)
        .json({
            ' message' : "User Failed To Raised Query"
        });
    };
});

const renderPlayListForm = asyncHandler(async(req, res)=>{

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : 'No Post Id Found...'
        });
    };

    const userId = req.user?._id;

    if(!userId){
        return res
        .status(400)
        .json({
            'message' : 'No User Id Found....'
        });
    };

    try {
        const fetchPrePlayList = await PlayList
        .find({
                userId : userId
        })
        .select('-userId')
        .exec();

        return res
        .status(200)
        .render('playListForm', {
            fetchPrePlayList,
            postId
        });
    } catch (error) {
        return res
        .status(500)
        .json({
            'message' : 'Internal Error Notable to fetched'
        });
    };
});

const createNewPlayList = asyncHandler(async(req, res)=>{

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : 'No PlaylistFound...'
        });
    };

    const userId = req.user?._id;

    if(!userId){
        return res
        .status(400)
        .json({
            'message' : 'You Cannot Save To PlayList WithOut LoggedIn'
        });
    };

    let { playListName } = req.body;

    console.log({playListName});

    try {
    const playList = await PlayList
    .find({ playListName : { $in : playListName }})
    .exec();

    if(playList.length == 0){
        
        try {

            await PlayList.create({
                userId : userId,
                savedPost : postId,
                playListName : playListName
            });

            return res
            .status(200)
            .json({
                'message' : 'successfull created the playlist'
            });
    
        } catch (error) {
            
            console.error('Error Message : ', error.message);

            return res
            .status(500)
            .json({
                'message' : 'Error while creating new Playlist'
            });
        }
    }

    playList.map(async (eachPost)=>{
        
        if(eachPost.savedPost.includes(postId)){

            eachPost.savedPost.pull(postId);

        }else{

            eachPost.savedPost.push(postId);

        }

        await eachPost.save();

    });

    return res
    .status(200)
    .json({
        'message' : "User SuccessFull Able to Create Or Post The UserId For PlayList..."
    });
    
    } catch (error) {

        console.error('Message Error : ', error.message);

        return res
        .status(500)
        .json({
            'message' : 'Internal Error For Saving Post In Playlist...'
        });
    }
});

const deletePostContent = asyncHandler(async(req, res)=>{
    
    const userId = req.user?._id;

    console.log({userId});

    if(!userId){
        return res
        .status(400)
        .json({
            'message' : "Only Varified User Can Detele"
        });
    }

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : 'Id is not found...'
        });
    };

    try {
        const postInfo = await userPost
        .findByIdAndDelete(postId)
        .exec();
        
        await deleteUserFromCloudinary(postInfo.mediaCont);
        
        return res
        .status(200)
        .json({
            'message' : 'SuccessFull Deleted The Post...'
        });
    } catch (error) {
        console.error("Message : ", error.message);
        return res
        .status(500)
        .json({
            'Message ' : "Error Occured In Deleting the Post"
        });
    };
});

const deletePlayList = asyncHandler(async(req, res)=>{
    const { playlistId } = req.params;

    if(!playlistId){
        return res
        .status(400)
        .json({
            'message' : 'Invalid PlaylistId...'
        });
    }

    try {
        await PlayList.findByIdAndDelete({ _id : playlistId});
    
        return res
        .status(200)
        .redirect('/api/v1/showcontandmaterial');
    } catch (error) {
        
        console.error('Error Message : ', error.message);

        return res
        .status(500)
        .json({
            'message ' : 'PlayList Failed To Delete Due To InterNal Error...'
        });
    }
});

const deleteComment = asyncHandler(async(req, res)=>{

});

const deleteQuery = asyncHandler(async(req, res)=>{

});

module.exports = {
    formToUpload,
    uploadContent,
    getCommentOfPost,
    showCommentUI,
    raiseQuery,
    showAllQuery,
    deletePostContent,
    renderPlayListForm,
    createNewPlayList,
    deletePlayList
}
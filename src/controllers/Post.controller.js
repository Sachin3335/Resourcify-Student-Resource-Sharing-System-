const { userPost } = require('../models/Post.model.js');
const { asyncHandler } = require('../utils/asyncHandler.js');
const { userSubjectArchitecture } = require('../utils/userSubjectArchitecture.js');
const { paginate } = require('../utils/pagination.js');

const viewPostAndMaterial = asyncHandler(async(req, res)=>{

    const userId = req.user?._id;

    try {
        const { page = 1, limit = 10 } = req.query;
    
        const totalCountEntry = await userPost.countDocuments();
    
        let allPost = userPost
        .find()
        .sort({ createdAt : -1 })
        .populate('UserId', 'UserName');
    
        allPost = paginate(allPost, { page, limit });
    
        const limitPostEntry = await allPost.exec();
    
        if(limitPostEntry.length == 0){
            return res
            .status(200)
            .json({
                message : "No Post Uploaded..."
            });
        }

        // posts...
        //console.log('Consoling limitPostEntry : ', limitPostEntry);
    
        return res
        .status(200)
        .render('showPublishCont', {
            userId,
            allPost : limitPostEntry,
            totalPage : Math.ceil(totalCountEntry/limit),
            currPage : parseInt(page)
        })

    } catch (error) {
        console.error('Error Occured : ', error.message);
        return res
        .status(501)
        .json({
            message : "Error Occured..."
        });
    }
});

const upVotePost = asyncHandler(async(req, res)=>{
    
    const { postId } = req.params;

    const q = req.query?.q;

    if(!postId){
        return res
        .status(400)
        .json({
            "message" : "Unable to fetched postId"
        });
    };

    const id = req.user?._id;

    if(!id){
        return res
        .status(401)
        .json({
            "message" : "Cannot Like Without LoggedIn..."
        });
    };

    try {
        const upVotedArray = await userPost
        .findById(postId)
        .select('-UserId -postTopic -postDescription -mediaCont');

        if(upVotedArray.upVotedBy.includes(id)){
    
            upVotedArray.upVotedBy.pull(id);
    
        }else{
    
            upVotedArray.upVotedBy.push(id);
    
        }
    
        await upVotedArray.save();
    
        return res
        .status(200)
        .redirect(`/api/v1/showcontandmaterial?q=${q}`);

    } catch (error) {
        console.error("Erroe Occured While Liking Post : ", error.message);
        
        return res
        .status(501)
        .json({
            "message" : "Server Error during Post Like..." 
        });
    };
})

const expandImage = asyncHandler((req, res)=>{
    const { imageLink } = req.params;

    if(imageLink.trim() == '' || !imageLink){
        return res
        .status(400)
        .json({
            'message' : 'No Image Link...'
        });
    };

    return res
    .status(200)
    .render('expandPostImage', {
        imageLink
    })
});

const getPostUsingSemAndBrach = asyncHandler(async(req, res)=>{

    const limit = 5;

    const { branch, subject, semester, page = 1 } = req.query;

    const totalPage = await userPost.countDocuments();

    try {

        const findUserSpecificPost = await userPost.find({ $and : [{
            branch : branch
        },{
            semester : semester
        },{
            subject : subject
        }]})
        .skip((page - 1)*limit)
        .limit(limit)
        .exec();

        const url = req.originalUrl;

        const oldUrl = url.split('&').slice(0, -1).join('&');

        return res
        .status(400)
        .render('semPost', {
            currPage : parseInt(page),
            url : oldUrl || url,
            totalPage : parseInt(totalPage/limit),
            findUserSpecificPost,
            userSubjectArchitecture
        })
    } catch (error) {
        
    }
});

module.exports = {
    viewPostAndMaterial,
    upVotePost,
    expandImage,
    getPostUsingSemAndBrach
}
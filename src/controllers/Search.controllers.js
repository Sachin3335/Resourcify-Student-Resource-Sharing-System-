const { userPost } = require('../models/Post.model.js');
const { PlayList } = require('../models/SavePost.model.js');
const { Query } = require('../models/Query.model.js');
const { asyncHandler } = require('../utils/asyncHandler.js');
const { paginate } = require('../utils/pagination.js');

const searchTagsAndKeyword = asyncHandler(async(req, res)=>{
        const { page = 1, q = q.toString() } = req.query;

        if(!page || !q){
            throw new Error("Error Occured While Fetching Querires...");
        }

        const limit = 10;

    try {
        const filter = {};
 
        if(q){
                filter.$text = { $search : q };
            }
 
        const total = await userPost.countDocuments(filter);

        let query = userPost
        .find(filter)
        .sort({ createdAt : -1 })
        .populate('UserId', 'UserName email');

        //create paginate
        query = paginate(query, { page, limit });
 
        const Projects = await query.exec();
 
        let userId = req.user?._id;
 
        if(!userId){
            userId = null;
        }
 
        return res
        .status(201)
        .render('SearchedPost', {
            Projects,
            total,
            currPage : parseInt(page),
            totalPage : Math.ceil(total/limit),
            q,
            userId
        })
 
    } catch (error) {
        console.error("Error Occured While Pagination : " + error.message);
        return res
        .status(500)
        .json({
            message : "Internal Server Error For SearchTagAndKeyWord..."
        })
    }
});

const getPlaylist = asyncHandler(async(req, res)=>{

    const userId = req.user?._id;

    if(!userId){
        return res
        .status(400)
        .json({
            'message':'No UserId'
        });
    }

    const getAccessedPlaylist = await PlayList
    .find({ userId })
    .populate('savedPost', 'postTopic')
    .select('-userId')
    .exec();

    // getAccessedPlaylist.forEach((eachPost)=>{
    //     console.log("Consoling SavedPost : ", eachPost?._id);
    // })

    return res
    .status(200)
    .render('getUserPlayList', {
        userId,
        getAccessedPlaylist
    })
})

const getPostSpecifiedById = asyncHandler(async(req, res)=>{

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : 'Error While Finding PostId'
        });
    }

    const fetchUserSearchedPost = await userPost
    .findById(postId)
    .exec();


    return res
    .status(200)
    .render('eachPost', {
        fetchUserSearchedPost
    });

});

const getAllQueries = asyncHandler(async(req, res)=>{

    try {

        const getAllQuery = await Query
        .find({})
        .populate('userId', 'UserName')
        .sort({createdAt : -1})
        .exec();


        if(getAllQuery.length == 0){
            return res
            .status(400)
            .json({
                'message' : 'No Query Reported'
            });
        }
    
        return res
        .status(200)
        .render('getAllQuery', {
            getAllQuery
        })
    } catch (error) {
        
        console.error("Error : ", error.message);

        return res
        .status(400)
        .json({
            'message' : 'Failed To Fetched All Query'
        });
    }
});

const respondQuery = asyncHandler(async(req, res)=>{

    const userName = req.user?.UserName;

    const { queryId } = req.params;

    const { response } = req.body;

    try {
        const getSpecificQuery = await Query
        .findByIdAndUpdate(queryId,
            {
                $push : {
                    response : {
                        userName : userName,
                        responseMsg : response
                    }
                }
            }
        );
    
       if(!getSpecificQuery){
        return res
        .status(400)
        .json({
            'message' : 'No Response is Being Done'
        });
       }
    
       return res
       .status(200)
       .json({
        'message' : 'Query Response Done SuccessFully...'
       });
    } catch (error) {
        console.error("Error : ", error.message);

        return res
        .status(500)
        .json({
            'message' : 'Thorwn Error...'
        })
    }

});

const deleteResponseQuery = asyncHandler(async(req, res)=>{

    const { queryId, responseId } = req?.params;

    if(!responseId || !queryId){
        return res
        .status(400)
        .json({
            'message' : 'responseId or queryId Failed Fetching...'
        });
    }

   try {
    
    await Query
    .findByIdAndUpdate(queryId,
        {
            $pull : { response : { _id : responseId } } 
        },
        { 
            new : true 
        }
    );
 
    return res
    .status(200)
    .redirect('/api/v1/queries');
   } catch (error) {
    console.error("Error Message : ", error.message);

    return res
    .status(500)
    .json({
        'message' : 'Unable To Unset The Response, Server Error...'
    });
   }
});

module.exports = {
    searchTagsAndKeyword,
    getPlaylist,
    getPostSpecifiedById,
    getAllQueries,
    respondQuery,
    deleteResponseQuery
}
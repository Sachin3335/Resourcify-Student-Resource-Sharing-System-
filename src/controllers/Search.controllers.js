const { Post, PlayList, Query, User, sequelize } = require('../models');
const { Op } = require('sequelize');
const { asyncHandler } = require('../utils/asyncHandler.js');

const searchTagsAndKeyword = asyncHandler(async(req, res)=>{
        const { page = 1, q = '' } = req.query;

        if(!q){
            return res.status(400).json({ message: 'Query missing' });
        }

        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = 5;

    try {
        const where = {};

        if(q){
            where[Op.or] = [
                { postTopic: { [Op.like]: `%${q}%` } },
                { postDescription: { [Op.like]: `%${q}%` } }
            ];
        }

        const total = await Post.count({ where });

        const Projects = await Post.findAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: limitNum,
            offset: (pageNum - 1) * limitNum,
            include: [{
                model: User,
                attributes: ['UserName', 'email']
            }]
        });

        let userId = req.user?.id || null;

        return res.status(200).render('SearchedPost', {
            Projects,
            total,
            currPage: pageNum,
            totalPage: Math.ceil(total / limitNum),
            q,
            userId
        })

    } catch (error) {
        console.error("Error Occured While Pagination : " + error.message);
        return res
        .status(500)
        .json({
            message : "Internal Server Error For SearchTagAndKeyWord..."
        });
    }
});

const getPlaylist = asyncHandler(async(req, res)=>{

    const userId = req.user?.id;

    if(!userId){
        return res
        .status(400)
        .json({
            message:'User must Login to get playlist' 
        });
    }

    const getAccessedPlaylist = await PlayList.findAll({ where: { userId }, attributes: { exclude: ['userId'] } });

    //console.log('Fetched Playlists:', getAccessedPlaylist); // Debug log

    const populated = await Promise
    .all(getAccessedPlaylist
    .map(async (pl) => {
        const postIds = Array.isArray(pl.savedPost) ? pl.savedPost : (pl.savedPost ? [pl.savedPost] : []);

        const posts = postIds.length ? await Post.findAll({ where: { id: postIds }, attributes: ['id', 'postTopic'] }) : [];

        return { ...pl.toJSON(), savedPost: posts };
    }));

    //console.log('Populated Playlists with Posts:', populated); // Debug log

    return res
    .status(200)
    .render('getUserPlayList', { 
        userId,
        getAccessedPlaylist: populated 
    });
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

    const fetchUserSearchedPost = await Post
    .findByPk(postId, {
        include: [{ 
            model: User,
            attributes: ['UserName']
        }]
    });

    return res
    .status(200)
    .render('eachPost', {
        fetchUserSearchedPost
    });

});

const getAllQueries = asyncHandler(async(req, res)=>{

    try {
        const getAllQuery = await Query.findAll({
            include: [
                {model: User,
                    attributes: ['UserName', 'id']
                },
                {model: Post,
                    attributes: ['id', 'postTopic', 'UserId']
                }
            ],
            order: [['createdAt', 'DESC']],
            raw: false,
            nest: true
        });

        if(getAllQuery.length === 0){
            return res.status(400).json({ message: 'No Query Reported' });
        }

        //console.log('Fetched Queries:', getAllQuery[0].dataValues.response); // Debug log

        return res
        .status(200)
        .render('getAllQuery', { getAllQuery });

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
    const userId = req.user?.id;
    if(!userId || !userName){
        return res.status(401).json({
            message: 'User must be logged in to respond to a query'
        });
    }

    const { queryId } = req.params;

    const { response } = req.body;

    try {
        const result = await sequelize.transaction(async (t) => {
            
            const record = await Query.findByPk(queryId, { transaction: t });

            if(!record){
                throw new Error("Query not found"); 
            }


            let existing = [];
            if (Array.isArray(record.response)) {
               
                existing = record.response;
            } else if (typeof record.response === 'string' && record.response.length > 2) {
                
                try {
                    existing = JSON.parse(record.response);
                    
                    if (!Array.isArray(existing)) {
                        existing = [];
                    }
                } catch (e) {
                    existing = [];
                }
            };

            const newResponse = [
                ...existing,
                {
                    userName,
                    responseMsg: response,
                    id: Date.now().toString()
                }
            ];

            await record.update({
                response: newResponse 
            },{
                transaction: t
            });

            return {
                message: 'Query Response Done SuccessFully...'
            };
        });

        return res
        .status(200)
        .json({ result });
        
    } catch (error) {
        console.error("Error (Transaction Rolled Back): ", error.message);

        return res
        .status(500)
        .json({ 
            message: 'An error occurred, transaction was rolled back.' 
        });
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

    const record = await Query.findByPk(queryId);
    
    if(!record){
        return res
        .status(400)
        .json({ 
            message: 'Query not found' 
        });
   }

    const existing = Array.isArray(record.response) ? record.response : [];

    const filtered = existing.filter(r => String(r.id || r._id) !== String(responseId));

    await record.update({ response: filtered });

    return res
    .status(200)
    .redirect('/api/v1/queries');
    }catch(error){
    console.error("Error Message : ", error.message);

    return res
    .status(500)
    .json({
        message: 'Unable To Unset The Response, Server Error...'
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
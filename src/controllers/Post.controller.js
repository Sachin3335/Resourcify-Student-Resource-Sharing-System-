const { Post, User, sequelize } = require('../models');
const { asyncHandler } = require('../utils/asyncHandler.js');
const { userSubjectArchitecture } = require('../utils/userSubjectArchitecture.js');

const viewPostAndMaterial = asyncHandler(async(req, res)=>{

    const userId = req.user?.id || null;  // Ensure we have a null if no user

    try {
        const { page = 1, limit = 10 } = req.query;
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, parseInt(limit) || 10);

        const totalCountEntry = await Post.count();

        const limitPostEntry = await Post.findAll({
            order: [['createdAt', 'DESC']],
            limit: limitNum,
            offset: (pageNum - 1) * limitNum,
            include: [{
                model: User,
                attributes: ['id', 'UserName']  // Include User's id
            }],
            attributes: {
                include: ['id', 'UserId', 'postTopic', 'postDescription', 'mediaCont', 'upVotedBy', 'createdAt']
            }
        });
    
        if(limitPostEntry.length == 0){
            return res
            .status(200)
            .json({
                message : "No Post Uploaded..."
            });
        }

        // posts...
        // console.log('Consoling limitPostEntry : ', limitPostEntry[0].dataValues.User.UserName);
    
        return res
        .status(200)
        .render('index', {
            userId,
            allPost : limitPostEntry,
            totalPage : Math.ceil(totalCountEntry / limitNum),
            currPage : pageNum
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
        const post = await Post.findByPk(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // normalize stored value into an array
        let upVotedBy = post.upVotedBy;
        if (!upVotedBy) upVotedBy = [];
        if (typeof upVotedBy === 'string') {
            try {
                upVotedBy = JSON.parse(upVotedBy);
            } catch (e) {
                upVotedBy = upVotedBy.split(',').filter(Boolean);
            }
        }
        if (!Array.isArray(upVotedBy)) upVotedBy = [];

        // normalize to strings for stable comparison
        const normalized = upVotedBy.map(x => String(x));
        const userIdStr = String(id);
        const idx = normalized.indexOf(userIdStr);

        if (idx !== -1) {
            normalized.splice(idx, 1);
        } else {
            normalized.push(userIdStr);
        }

        const jsonVal = JSON.stringify(normalized);
           
            await sequelize.query(
                'UPDATE `Posts` SET `upVotedBy` = ? WHERE `id` = ?;'
                ,{ 
                    replacements: [jsonVal, postId]
                }
            );

        // redirect preserving q only if present
        const redirectUrl = q ? `/api/v1/showcontandmaterial?q=${encodeURIComponent(q)}` : '/api/v1/showcontandmaterial';
        return res
        .status(200)
        .redirect(redirectUrl);

    } catch (error) {
        console.error('Error Occured While Liking Post : ', error);
        return res
        .status(500)
        .json({
            message: 'Server Error during Post Like...', error: error.message
        });
    }
});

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
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = limit; // numeric

    try {
        
        const hasFilters = [branch, semester, subject].some(v => v !== undefined && v !== '');

        if (!hasFilters) {
            
            return res
            .status(200)
            .render('semPost', {
                currPage: pageNum,
                url: req.originalUrl,
                totalPage: 0,
                findUserSpecificPost: [],
                userSubjectArchitecture,
                searched: false
            });
        }

        const where = {};
        if ( branch ) where.branch = branch;
        if ( semester ) where.semester = semester;
        if ( subject ) where.subject = subject;

        const totalCount = await Post.count({ where });

        const findUserSpecificPost = await Post.findAll({
            where,
            order: [['createdAt', 'DESC']],
            limit: limitNum,
            offset: (pageNum - 1) * limitNum
        });

        const url = req.originalUrl;

        const oldUrl = url.split('&').slice(0, -1).join('&');

        return res
        .status(200)
        .render('semPost', {
            currPage: pageNum,
            url: oldUrl || url,
            totalPage: Math.ceil(totalCount / limitNum),
            findUserSpecificPost,
            userSubjectArchitecture,
            searched: true
        });
    } catch (error) {
        console.error('Error fetching semester posts:', error.message);
        return res
        .status(500)
        .json({
            status: 'error',
            message: 'Something went wrong!'
        });
    }
});

module.exports = {
    viewPostAndMaterial,
    upVotePost,
    expandImage,
    getPostUsingSemAndBrach
}
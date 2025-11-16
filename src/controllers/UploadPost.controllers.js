const { Post, Comment, Query, PlayList, User, sequelize } = require('../models');
const { asyncHandler } = require('../utils/asyncHandler.js');
const { userSubjectArchitecture } = require('../utils/userSubjectArchitecture.js');
const { UploadOnCloudinary, deleteUserFromCloudinary } = require('../utils/UploadOnCloudinary.js');

const formToUpload = asyncHandler(async (req, res)=>{
    if (!req.user) {
        return res.redirect('/api/v1/auth');
    }

    return res
    .status(200)
    .render('uploadContent', {
        userSubjectArchitecture,
        userId: req.user.id,
        userName: req.user.UserName
    });
})

const uploadContent = asyncHandler(async (req, res) => {
    
    const { postTopic, postDescription, branch, semester, subject } = req.body;

    if(
        [postDescription, postTopic, branch, semester, subject].some((field)=>{
            return !field || field.trim() === '';
        })
    ){
        return res
        .status(400)
        .json({
            message : "No Feild Should Be Empty..."
        });
    }

    const files = req.files;
    if(!files || files.length == 0){
        return res
        .status(400)
        .json({
            message : "No File Fetched..."
        });
    }

    const _id = req.user?.id;
    if(!_id){
        return res
        .status(401)
        .json({
            message : "Not Authorized To Post"
        });
    };

    let linkFromCloudinary = null; 

    try {
        linkFromCloudinary = await UploadOnCloudinary(files);

        if (!linkFromCloudinary || linkFromCloudinary.length === 0) {
            throw new Error("Cloudinary upload failed or returned no data.");
        }

    } catch (uploadError) {
        console.error("Error Message (Cloudinary Upload):", uploadError.message);
        return res
        .status(500)
        .json({
            message: "Error While Uploading Files to Cloudinary",
            error: uploadError.message
        });
    }

    const t = await sequelize.transaction(); 
    try {
        const mediaResponse = linkFromCloudinary.map((media) => ({
            resourceLink: media.secure_url,
            resourceType: media.resource_type,
            publicId: media.public_id
        }));

        const finalizedData = await Post.create({
            UserId: _id,
            postTopic,
            postDescription,
            mediaCont: mediaResponse,
            subject,
            semester,
            branch
        },{
            transaction: t
        });

        await t.commit();

        return res
        .status(200)
        .json({
            message: "Detail Fetched Successfully (Transaction Committed)",
            data: finalizedData
        });

    } catch (dbError) {
        await t.rollback();

        try {
            const mediaToRollback = linkFromCloudinary.map((media) => ({

                publicId: media.public_id,

                resourceType: media.resource_type

            }));
            await deleteUserFromCloudinary(mediaToRollback);

        }catch(cleanupErr) {
            console.error("CRITICAL ERROR: DB rolled back, but Cloudinary cleanup failed:", cleanupErr.message);
        }

        console.error("Error Message (Database Transaction):", dbError.message);
        return res
        .status(500)
        .json({
            message: "Error While Saving Content (Transaction Rolled Back)",
            error: dbError.message
        });
    }
});

const showCommentUI = asyncHandler(async(req, res)=>{

    const { postId } = req.params;

    if(!postId){
        return res
        .status(400)
        .json({
            "message" : "No PostId Fetched..."
        });
    };

    const showComment = await Comment
    .findAll({
        where: {
            PostId: postId
        },
        order: [['createdAt', 'DESC']],
        include: [{ 
            model: User, attributes: ['UserName'] 
        }]
    });

    //console.log("ShowComment : ", showComment[0].dataValues.User.UserName);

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

    const id = req.user?.id;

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
        const userCommentPostOnDB = await Comment
        .create({
            UserId: id,
            PostId: postId,
            comment: userComment
        });

        if(!userCommentPostOnDB){
            return res
            .status(400)
            .json({
                message : "Internal Error May Be with DB..."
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
        return res.status(400).json({ message: 'No Query for the Post' });
    }

    try {
        const showAllQueryPost = await Query.findAll({
            where: { PostId: postId },
            order: [['createdAt', 'DESC']],
            include: [
                { model: User, attributes: ['UserName', 'email'] },
                { model: Post, attributes: ['postTopic', 'createdAt'] }
            ]
        });

        const inferredPostId = postId || (showAllQueryPost && showAllQueryPost.length > 0 && showAllQueryPost[0].Post ? showAllQueryPost[0].Post.id : null);
        return res
        .status(200)
        .render('postQuery', {
            postId: inferredPostId,
            showAllQueryPost: showAllQueryPost || []
        });

    } catch (error) {
        console.error('Consoling Error while fetching queries: ', error);
        return res
        .status(500)
        .json({
            status: 'error',
            message: 'Something went wrong!'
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

    const postIdFromParams = req.params?.postId;
    const postIdFromBody = req.body?.postId;
    const postId = postIdFromParams || postIdFromBody;

    if(!postId){
        return res
        .status(400)
        .json({
            'message' : 'Query For The SpecificPost (postId missing)'
        });
    }

    try {
        
    const prcQueryMessage = await Query
    .create({
        userMessage,
        userId: id,
        PostId: postId
    });

        if(!prcQueryMessage){
            return res.status(400).json({ message: 'Query Failed To Save In DB' });
        }

        return res
        .status(200)
        .json({
            message: 'Query Executed SuccessFull...'
        });

    } catch (error) {
        console.error("Error While Raise Query : ", error.message);
        return res
        .status(500)
        .json({
            status: 'error',
            message: 'User failed to raise query'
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
        .findAll({
            where: { userId },
            attributes: { 
                exclude: ['userId'] 
            }
        });

        return res
        .status(200)
        .render('playListForm',
            {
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

    const { selectedPlaylists, newPlayListName } = req.body;

    let selected = [];
    if (Array.isArray(selectedPlaylists)) selected = selectedPlaylists.map(String);
    else if (typeof selectedPlaylists === 'string' && selectedPlaylists.trim() !== '') selected = [selectedPlaylists];
    const newName = typeof newPlayListName === 'string' ? newPlayListName.trim() : '';

    try {
        await sequelize.transaction(async (t) => {
            
            const userPlaylists = await PlayList.findAll({ 
                where: { userId },
                transaction: t 
            });

            for (const pl of userPlaylists) {
                const saved = Array.isArray(pl.savedPost) ? pl.savedPost.map(String) : [];
                const shouldContain = selected.includes(pl.playListName);

                if (shouldContain && !saved.includes(String(postId))) {

                    saved.push(String(postId));

                    await pl.update({

                        savedPost: saved
                    },{
                        transaction: t 
                    });

                } else if (!shouldContain && saved.includes(String(postId))){

                    const filtered = saved.filter(p => p !== String(postId));

                    await pl.update({ savedPost: filtered }, { transaction: t }); 
                }
            }

            if (newName) {
                const exists = await PlayList.findOne({ 
                    where: {
                        userId, 
                        playListName: newName 
                    },
                    transaction: t 
                });
                
                if (!exists) {
                    await PlayList.create({ 
                        userId, 
                        savedPost: [String(postId)], 
                        playListName: newName 
                    },{
                        transaction: t
                    });
                } else {
                    const saved = Array.isArray(exists.savedPost) ? exists.savedPost.map(String) : [];

                    if (!saved.includes(String(postId))) {

                        saved.push(String(postId));

                        await exists.update({ savedPost: saved }, { transaction: t }); 
                    }
                }
            }
        });

        return res
        .status(200)
        .json({
            message: 'Playlists updated successfully'
        });

    } catch (error) {

        console.error('Message Error : ', error.message);

        return res
        .status(500)
        .json({ 
            message: 'Internal Error. All playlist changes were rolled back.' 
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

    let postInfo;
    try {
        postInfo = await Post.findByPk(postId);

        if(!postInfo) return res
        .status(404)
        .json({
            message: 'Post not found'
        });
    } catch (error) {
        console.error("Message : ", error.message);
        return res
        .status(500)
        .json({
            'Message ' : "Error finding the post to delete"
        });
    }

    try {
        await sequelize.transaction(async (t) => {
            
            await Post.destroy({ 
                where: { 
                    id: postId 
                },
                transaction: t 
            });

            await deleteUserFromCloudinary(postInfo.mediaCont);
        });

        return res
        .status(200)
        .json({
            message: 'SuccessFull Deleted The Post and associated media.'
        });

    } catch (error) {
        console.error("Message : ", error.message);
        return res
        .status(500)
        .json({
            'Message ' : "Error Occured In Deleting the Post. Operation was rolled back."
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
        await PlayList.destroy({
            where: { 
                id: playlistId 
            }
        });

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
    deletePlayList,
    deleteComment, 
    deleteQuery
}
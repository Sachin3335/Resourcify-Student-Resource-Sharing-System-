const express = require('express')
const postRoute = express.Router();
const { upload } = require('../middleware/Upload.middleware.js');
const { isUserVarified } = require('../middleware/AuthUser.middleware.js');
const { searchTagsAndKeyword, getPlaylist, getPostSpecifiedById, getAllQueries, respondQuery, deleteResponseQuery } = require('../controllers/Search.controllers.js');
const { viewPostAndMaterial, upVotePost, expandImage, getPostUsingSemAndBrach } = require('../controllers/Post.controller.js');
const { formToUpload,
        uploadContent,
        getCommentOfPost,
        showCommentUI, 
        raiseQuery, 
        showAllQuery,
        deletePostContent,
        renderPlayListForm,
        createNewPlayList,
        deletePlayList
        } = require('../controllers/UploadPost.controllers.js');

postRoute.get('/showcontandmaterial',isUserVarified, viewPostAndMaterial);
postRoute.get('/search', isUserVarified, searchTagsAndKeyword);
postRoute.get('/upload', isUserVarified, formToUpload);
postRoute.post('/upload', isUserVarified, upload.array('userUploadMaterial', 5), uploadContent);
postRoute.get('/comment/:postId', isUserVarified, showCommentUI);
postRoute.post('/comment/:postId', isUserVarified, getCommentOfPost);
postRoute.get('/like/:postId',isUserVarified, upVotePost);
postRoute.get('/query/:postId', isUserVarified, showAllQuery);
postRoute.post('/query/:postId', isUserVarified, raiseQuery);
postRoute.get('/enlargerImage/:imageLink', expandImage);
postRoute.delete('/delCont/:postId',isUserVarified, deletePostContent);
postRoute.get('/savetoplaylist/:postId',isUserVarified, renderPlayListForm);
postRoute.post('/savetoplaylist/:postId', isUserVarified, createNewPlayList);
postRoute.get('/userPlaylist', isUserVarified, getPlaylist);
postRoute.get('/showcontandmaterial/:postId', isUserVarified, getPostSpecifiedById);
postRoute.get('/queries',isUserVarified, getAllQueries);
postRoute.post('/queries/:queryId', isUserVarified, respondQuery);
postRoute.get('/quries/:queryId/unset/:responseId', isUserVarified, deleteResponseQuery);
postRoute.get('/semPost', isUserVarified, getPostUsingSemAndBrach)
postRoute.delete('/playlist/:playlistId', isUserVarified, deletePlayList)

module.exports = {
    postRoute
}
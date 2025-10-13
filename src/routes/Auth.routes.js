const express = require('express')
const authRoute = express.Router();
const { signUpForm, signUpUser, loginUser, logOut} = require('../controllers/Auth.controllers.js');
const { isUserVarified } = require('../middleware/AuthUser.middleware.js');

authRoute.get('/auth', signUpForm);
authRoute.post('/auth/signup', signUpUser);
authRoute.post('/auth/login', loginUser);
authRoute.get('/auth/logout',isUserVarified, logOut);

module.exports = {
    authRoute
}
const { User, sequelize } = require('../models');
const { Op } = require('sequelize');
const { asyncHandler } = require('../utils/asyncHandler.js');

const GenerateAccessTokenAndRefreshToken = async (userInstance, transaction = null)=>{
    try {
        
        // const fetchDetailOfUser = await User.findByPk(userId, { transaction }); 
        
        // if (!fetchDetailOfUser) {
        //     throw new Error("User not found");
        // }

        const accessToken = await userInstance.generateAccessToken();
    
        const refreshToken = await userInstance.generateRefreshToken();

        await userInstance.update({ RefreshToken: refreshToken }, { 
            validate: false,
            transaction
        });
    
        return {
            refreshToken,
            accessToken
        }

    } catch (error) {
        console.error("Logging Error : ", error.message);

        throw new Error("Failed To GenerateAccessTokenAndRefreshToken");
    }
}

const signUpForm = asyncHandler((req, res)=>{
    return res
    .status(201)
    .render('signUpForm');
})

const signUpUser = asyncHandler(async (req, res) => {
    

    const { UserName, email, password } = req.body;
    
    if (!UserName || typeof UserName !== 'string' || UserName.trim().length < 3) {
        return res
        .status(400)
        .json({
            message: "Username must be at least 3 characters long"
        });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
        return res
        .status(400)
        .json({
            message: "Please provide a valid email address"
        });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
        return res
        .status(400)
        .json({
            message: "Password must be at least 6 characters long"
        });
    }

    const existing = await User.findOne({
        where: {
            [Op.or]: [
                { email: email.toLowerCase() },
                { UserName: UserName.toLowerCase() }
            ]
        }
    });

    if (existing) {
        return res.status(400).json({
            message: "Username or email already exists"
        });
    }

    try {
        let user, refreshToken, accessToken;

        await sequelize.transaction(async (t) => {
            
            user = await User.create({
                UserName: UserName.trim(),
                email: email.toLowerCase().trim(),
                password: password
            }, { transaction: t });

            
            const tokens = await GenerateAccessTokenAndRefreshToken(user, t); // 👈 Pass 't'
            refreshToken = tokens.refreshToken;
            accessToken = tokens.accessToken;

        });
        
        const options = {
            httpOnly: true,
            secure: false,
            sameSite: 'lax'
        };

        return res
            .status(201)
            .cookie('refreshToken', refreshToken, options)
            .cookie('accessToken', accessToken, options)
            .redirect('/api/v1/showcontandmaterial');

    } catch (error) {

        console.error('Signup error (Transaction Rolled Back):', error);
        
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({
                message: error.errors[0].message
            });
        }
        
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                message: "Username or email already exists"
            });
        }
        
        return res.status(500).json({
            message: "Error creating user account (Transaction Rolled Back)"
        });
    }
});


const loginUser = asyncHandler(async(req, res)=>{

    try {
        const { UserNameOrEmail, password } = req.body;

        if(!UserNameOrEmail || !password) {
            return res.status(401).json({
                message: "User Must Fill Both The Field To Login"
            });
        }
    
        const user = await User.findOne({
            where: {
                [Op.or]: [
                    { email: UserNameOrEmail },
                    { UserName: UserNameOrEmail }
                ]
            }
        });

        if(!user) {
            return res.status(404).json({
                message: "User Doesn't Exist For The Following Email Or UserName"
            });
        }
    
        const isPasswordValid = await user.comparePassword(password);
        if(!isPasswordValid) {
            return res.status(401).json({
                message: "Incorrect Password"
            });
        }

        const { refreshToken, accessToken } = await GenerateAccessTokenAndRefreshToken(user);
        
        const options = {
            httpOnly: true,
            secure: false
        };
            
        return res
        .status(200)
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .redirect('/api/v1/showcontandmaterial');

    } catch (error) {

        console.error('Error Type : ', error);

        return res
        .status(501)
        .json({
            message : 'User Failed Login Due To Server Default...'
        });
    }
})


const logOut = asyncHandler(async(req, res) => {

    const userId = req.user?._id || req.user?.id;

    if (!userId) {
        console.log('No user ID found in request'); 
        return res.status(401).json({
            message: "User not authenticated"
        });
    }

    try {
        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await user.update({ RefreshToken: null }, { 
            validate: false 
        });

        const options = {
            httpOnly: true,
            secure: false, 
            sameSite: 'lax',
            path: '/' 
        };
        
        return res
            .status(200)
            .clearCookie('refreshToken', options)
            .clearCookie('accessToken', options)
            .redirect('/api/v1/auth');
    } catch (error) {
        console.error('Logout error:', error);
        return res.status(500).json({
            message: "Error during logout"
        });
    }
});

module.exports = {
    signUpUser,
    loginUser,
    logOut,
    signUpForm
}
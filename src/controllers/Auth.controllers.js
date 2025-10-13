const { userModel } = require('../models/User.model.js');
const { asyncHandler } = require('../utils/asyncHandler.js');

const GenerateAccessTokenAndRefreshToken = async (_id)=>{
    try {

        const fetchDetailOfUser = await userModel.findById(_id);

        const accessToken = await fetchDetailOfUser.generateAccessToken();
    
        const refreshToken = await fetchDetailOfUser.generateRefreshToken();

        fetchDetailOfUser.RefreshToken = refreshToken;
    
        await fetchDetailOfUser.save({ validateBeforeSave : false });
    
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

const signUpUser = asyncHandler(async (req, res)=>{

    const { UserName, email, password } = req.body;

        if(
            [UserName, email, password].some((field)=>{
                return field === '';
            })
        ){
            return res
            .status(401)
            .send("No Feild Should Be Empty...");
        }

    try {
    
        const isUserAlredyExists = await userModel.find({ 
            $or : [{email}, {UserName}] 
        });
    
        if(isUserAlredyExists.length > 0){
            return res
            .status(401)
            .json({
                message : "User Already Exists With Same UserName and Email"
            });
        }
    
        const uniqueUser = new userModel({
            UserName : UserName,
            email : email,
            password : password,
        })
    
        const saveUniqueUser = await uniqueUser.save();
    
        const _id = saveUniqueUser?._id;

        const {refreshToken,  accessToken} = await GenerateAccessTokenAndRefreshToken(_id);
        
        const options = {
        httpOnly : true,
        secure : true,
        }
    
        return res
        .cookie('refreshToken', refreshToken, options)
        .cookie('accessToken', accessToken, options)
        .redirect('/api/v1/showcontandmaterial');
    } catch (error) {
        console.error("Error Occured : ", error.message);
        return res
        .status(500)
        .json({
            error : "Error While SignUp User"
        });
    }
}) 


const loginUser = asyncHandler(async(req, res)=>{

    try {
        const { UserNameOrEmail, password } = req.body;

        if(
            [UserNameOrEmail, password].some((field)=>{
                return field === '';
            })
        ){
            return res
            .status(401)
            .json({
                message : "User Must Fill Both The Field To Login"
            });
        }
    
        const fetchRegisteredUser = await userModel.findOne({
            $or : [
                { email : UserNameOrEmail },
                { UserName : UserNameOrEmail }
            ]
        });
    
        if(!fetchRegisteredUser){
            return res
            .status(404)
            .json({
                message : "User Doesn't Exist For The Following Email Or UserName"
            });
        }
    
        const isPasswordCorrect = await fetchRegisteredUser.isPasswordCorrect(password);

        if(!isPasswordCorrect){
             return res
            .status(401)
            .send("Incorrect Password Pls Enter Correct Password To login");
        }
        
        const _id =  fetchRegisteredUser?._id;

        const {refreshToken,  accessToken} = await GenerateAccessTokenAndRefreshToken(_id);
        
        const options = {
            httpOnly : true,
            secure : true,
        }
            
        return res
        .status(201)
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


const logOut = asyncHandler(async(req, res)=>{

    const _id = req.user?._id;

    if(!_id){
        return res
        .status(401)
        .json({
            message : "Something Fishy... || It's a malicious Activity..."
        });
    }

    try {
        const fetchUserDetail = await userModel
        .findOneAndUpdate(_id, {
                $unset : { RefreshToken : 1 }
            },{
                new : true
            })
            .select('-password')
            .exec();
    
        if(!fetchUserDetail){
            return res
            .status(400)
            .json({
                message : 'No Detail Found For The User...'
            })
        }
    
         const options = {
            httpOnly: true,
            secure: true
        }
    
        return res
        .status(200)
        .clearCookie('refreshToken', options)
        .clearCookie('accessToken', options)
        .redirect('/api/v1/auth');
    } catch (error) {
        return res
        .status(501)
        .json({
            message : "User Failed To LogOut..."
        });
    }
})

module.exports = {
    signUpUser,
    loginUser,
    logOut,
    signUpForm
}
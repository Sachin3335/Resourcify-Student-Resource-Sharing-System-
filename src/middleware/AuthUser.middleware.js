const jwt = require('jsonwebtoken');
const { userModel } = require('../models/User.model.js');

const isUserVarified = async (req, res, next)=>{

    const token = req.cookies?.accessToken;

    // Insted of json we have to use
    // Redirect which return User 
    // To The Login Route
    if(!token){
        // return res
        // .status(401)
        // .redirect('/api/v1/auth');
        req.user = null;
        return next();
    }

    try {
        const verifyToken = jwt.verify(token, process.env.accessTokenKey);
    
        const user = await userModel
        .findOne({_id : verifyToken?._id})
        .select('-password')
        .exec();

        if(!user){
            return res
            .status(400)
            .json({
                "message" : "No User Found..."
            });
        }
    
        req.user = user;
    
        next();

    } catch (error) {
        
        console.error(`User Verification Failed : ${error.message}`);

        next(error);

    }
}


module.exports = {
    isUserVarified
}
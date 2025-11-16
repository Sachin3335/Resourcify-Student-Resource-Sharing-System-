const jwt = require('jsonwebtoken');
const { User } = require('../models');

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
        const verifyToken = jwt.verify(token,
            process.env.accessTokenKey 
            || process.env.JWT_SECRET 
            || 'access-secret');
         

        // Try primary key lookup using common token fields
        const lookupId = verifyToken._id || verifyToken.id;
        let user = null;

        if (lookupId !== undefined && lookupId !== null) {
            user = await User.findByPk(lookupId, {
                attributes: {
                    exclude: ['password'] 
                }
            });
            // console.log('findByPk result for id', lookupId, ':', !!user);
        }

        // Fallback: try to find by username or email if id lookup failed
        if (!user && verifyToken.UserName) {
            user = await User
            .findOne({
                where: {
                    UserName: verifyToken.UserName
                },attributes: {
                    exclude: ['password'] 
                }
            });
        }
        if (!user && verifyToken.email) {
            user = await User
            .findOne({
                where: {
                    email: verifyToken.email
                },
                attributes: {
                    exclude: ['password'] 
                } 
            });
        }

        if(!user){
            console.log('No user found for token'); // Debug log
            req.user = null;
            return next();
        }

        // Normalize req.user to a plain object that includes both id and _id
        const userObj = (typeof user.toJSON === 'function') ? user.toJSON() : user;
        
        req.user = Object
        .assign(
            {}, 
                userObj,
            {
                id: userObj.id,
                _id: userObj.id
            });

        return next();

    } catch (error) {
        console.error(`User Verification Failed : ${error.message}`);
        next(error);
    }
}


module.exports = {
    isUserVarified
}
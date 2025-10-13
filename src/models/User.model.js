const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema(
    {
        UserName : {
            type : String,
            minLength : [8, "MinChar Must Be Of 8"],
            required : true,
            trim : true,
            unique : true,
            lowercase : true,
            index : true,
        },
        password : {
            type : String,
            minLength : [8, "MinChar Must Be Of 8"],
            required : true,
            trim : true,
            unique : true,
        },
        email : {
            type : String,
            required : true,
            trim : true,
            unique : true,
            lowercase : true
        },
        Avatar : {
            type : String,
            trim : true,
        },
        Resource_type : {
            type : String,
            trim : true
        },
        PublicId : {
            type : String,
            trim : true
        },
        RefreshToken : {
            type : String,
            trim : true
        }
    },{
        timestamps : true
    });


userSchema.pre('save', async function(next){
    if(!this.isModified('password')){
        return next();
    }
    this.password = await bcrypt.hash(this.password, 10);
    return next();
})

userSchema.methods.isPasswordCorrect = async function(password){

    return await bcrypt.compare(password, this.password);

}

userSchema.methods.generateAccessToken = function (){

    const payload = {
        _id : this._id,
        UserName : this.UserName
    }

    return jwt.sign(
        payload,
        process.env.accessTokenKey,
        {
            expiresIn : '1d'
        }
    )

}

userSchema.methods.generateRefreshToken = function (){
     const payload = {
        _id : this._id,
    }

    return jwt.sign(
        payload,
        process.env.refreshTokenKey,
        {
            expiresIn : '1h'
        }
    )
}



const userModel = mongoose.model('User', userSchema);

module.exports = {
    userModel
}
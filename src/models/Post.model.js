const { Model, DataTypes } = require('sequelize');

const initPost = (sequelize) => {
    class Post extends Model {}

Post.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    UserId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    upVotedBy: {
        type: DataTypes.JSON, // store array of user IDs
        allowNull: true,
        defaultValue: []
    },
    semester: DataTypes.STRING,
    subject: DataTypes.STRING,
    branch: DataTypes.STRING,
    postTopic: {
        type: DataTypes.STRING,
        allowNull: false
    },
    postDescription: DataTypes.TEXT,
    mediaCont: {
        type: DataTypes.JSON,
        allowNull: true
    }
}, {
    sequelize,
    modelName: 'Post',
    tableName: 'Posts',
    timestamps: true
});

    return Post;
};

module.exports = initPost;
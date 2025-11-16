const { Model, DataTypes } = require('sequelize');

const initComment = (sequelize) => {
    class Comment extends Model {}

Comment.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    UserId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    PostId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    comment: DataTypes.TEXT
}, {
    sequelize,
    modelName: 'userSpecifiedComment',
    timestamps: true
});

    return Comment;
};

module.exports = initComment;
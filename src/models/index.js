const { sequelize } = require('../db/index.db');
const initUser = require('./User.model');
const initPost = require('./Post.model');
const initComment = require('./Comment.model');
const initQuery = require('./Query.model');
const initPlayList = require('./SavePost.model');

const User = initUser(sequelize);
const Post = initPost(sequelize);
const Comment = initComment(sequelize);
const Query = initQuery(sequelize);
const PlayList = initPlayList(sequelize);

User.afterSync(async () => {
    // Add any default users or data initialization here if needed
});

// Associations
User.hasMany(Post, { foreignKey: 'UserId' });
Post.belongsTo(User, { foreignKey: 'UserId' });

User.hasMany(Comment, { foreignKey: 'UserId' });
Comment.belongsTo(User, { foreignKey: 'UserId' });

Post.hasMany(Comment, { foreignKey: 'PostId' });
Comment.belongsTo(Post, { foreignKey: 'PostId' });

User.hasMany(PlayList, { foreignKey: 'userId' });
PlayList.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Query, { foreignKey: 'userId' });
Query.belongsTo(User, { foreignKey: 'userId' });

Post.hasMany(Query, { foreignKey: 'PostId' });
Query.belongsTo(Post, { foreignKey: 'PostId' });

module.exports = {
    sequelize,
    User,
    Post,
    Comment,
    Query,
    PlayList
};
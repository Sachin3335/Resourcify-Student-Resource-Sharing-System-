const { Model, DataTypes } = require('sequelize');

const initPlayList = (sequelize) => {
    class PlayList extends Model {}

PlayList.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: DataTypes.INTEGER,
    savedPost: {
        type: DataTypes.JSON,
        allowNull: true
    },
    playListName: DataTypes.STRING
}, {
    sequelize,
    modelName: 'PlayList',
    timestamps: true
});

    return PlayList;
};

module.exports = initPlayList;
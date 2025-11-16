const { Model, DataTypes } = require('sequelize');

const initQuery = (sequelize) => {
    class Query extends Model {}

Query.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userMessage: DataTypes.TEXT,
    response: {
        type: DataTypes.JSON,
        allowNull: true
    },
    userId: DataTypes.INTEGER,
    PostId: DataTypes.INTEGER
}, {
    sequelize,
    modelName: 'Query',
    timestamps: true
});

    return Query;
};

module.exports = initQuery;
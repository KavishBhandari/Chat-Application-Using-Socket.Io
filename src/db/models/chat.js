'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class chat extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  chat.init({
    senderId: {type:DataTypes.INTEGER, allowNull:false},
    receiverId: {type:DataTypes.INTEGER, allowNull:true},
    message: {type:DataTypes.TEXT, allowNull:false},
    groupId: {type:DataTypes.INTEGER, allowNull:true},
    deletedAt: {type: DataTypes.DATE, allowNull:true, defaultValue:null}
  }, {
    sequelize,
    modelName: 'chat',
    tableName: "chat"
  });
  return chat;
};
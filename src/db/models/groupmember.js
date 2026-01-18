'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class groupMember extends Model {
    
    static associate(models) {
      
    }
  }
  groupMember.init({
    groupId: {type:DataTypes.INTEGER, allowNull:false},
    userId: {type:DataTypes.INTEGER, allowNull:false},
    admin: {type:DataTypes.BOOLEAN, defaultValue:false},
    deletedAt: {type: DataTypes.DATE, allowNull:true, defaultValue:null}
  }, {
    sequelize,
    modelName: 'groupMember',
    tableName: "groupMember"
  });
  return groupMember;
};
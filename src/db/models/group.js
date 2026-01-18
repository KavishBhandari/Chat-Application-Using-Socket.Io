'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class group extends Model {
    
    static associate(models) {
      
    }
  }
  group.init({
    groupName: {type:DataTypes.STRING, allowNull:false},
    createdBy: {type:DataTypes.INTEGER, allowNull:false},
    deletedAt: {type: DataTypes.DATE, allowNull:true, defaultValue:null}
  }, {
    sequelize,
    modelName: 'group',
    tableName: "group"
  });
  return group;
};
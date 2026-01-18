'use strict';

const commonHelper = require('../../helper/commonHelper');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
    */
    await queryInterface.bulkInsert('user', [
      {
        name: 'John Doe',
        email: "kavishbhandari5@gmail.com",
        password: await commonHelper.hashPassword("Kavish@05"),
        createdAt : new Date(),
        updatedAt: new Date()
        
      },
      {
        name: 'John Doe',
        email: "kavibhandari2002@gmail.com",
        password: await commonHelper.hashPassword("Kavish@05"),
        createdAt : new Date(),
        updatedAt: new Date()
      },
      {
        name: 'John Doe',
        email: "kavishbhandari052002@gmail.com",
        password: await commonHelper.hashPassword("Kavish@05"),
        createdAt : new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};

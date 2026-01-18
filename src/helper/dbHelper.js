class DBHelper {
    getData = async (model, condition, attributes, findOne = true) => {
        const response = findOne ?
            await model.findOne({ where: condition, attributes: attributes }) :
            await model.findAll({ where: condition, attributes: attributes });

        return findOne ? response.dataValues : response;
    };

    updateData = async (model, condition, data, transaction) => {
        return await model.update(data, { where: condition }, { transaction });
    };

    deleteData = async (model, condition, transaction) => {
        return await model.destroy({ where: condition }, { transaction });
    };

    createData = async (model, body, transaction, bulkCreate = false) => {
        const data = bulkCreate ?
            await model.create(body, { transaction }) :
            await model.bulkCreate(body, { transaction });
        return data;
    };
};

module.exports = new DBHelper();
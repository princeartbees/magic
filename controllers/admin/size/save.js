const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const sizeModel = require('../../../models/sizes.model');
exports.saveCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { sizeid, size_name, description } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (size_name && size_name.trim() != '' && size_name != null) {
                let uppercaseSizename = size_name.toUpperCase();
                if (sizeid && sizeid.trim() != '' && mongoose.Types.ObjectId.isValid(sizeid)) {
                        let sizeDataExist = await primary.model(constants.MODELS.size, sizeModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(sizeid) }, size_name: uppercaseSizename }).lean();
                        if (sizeDataExist && sizeDataExist != null) {
                            return responseManager.badrequest({ message: 'Size already exist...!' }, res);
                        } else {
                            let updateobj = {
                                size_name: size_name.toUpperCase(),
                                description: (description && description.trim() != '') ? description : '',
                                updatedBy : new mongoose.Types.ObjectId(adminData._id)
                            };
                            await primary.model(constants.MODELS.size, sizeModel).findByIdAndUpdate(sizeid, updateobj);
                            let updatedsizeData = await primary.model(constants.MODELS.size, sizeModel).findById(sizeid).lean();
                            return responseManager.onSuccess('Size updated successfully...', updatedsizeData, res);
                        }
                } else {
                    let sizeExist = await primary.model(constants.MODELS.size, sizeModel).findOne({ size_name: uppercaseSizename }).lean();
                    if (sizeExist && sizeExist != null) {
                        return responseManager.badrequest({ message: 'Size already exist...!' }, res);
                    } else {
                        let obj = {
                            size_name: size_name.toUpperCase(),
                            description: (description && description.trim() != '') ? description : '',
                            createdBy : new mongoose.Types.ObjectId(adminData._id),
                            updatedBy : new mongoose.Types.ObjectId(adminData._id)
                        };
                        let sizeData = await primary.model(constants.MODELS.size, sizeModel).create(obj);
                        return responseManager.onSuccess('Size add successfully...', sizeData, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid size name to add or update size...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const advertisingpageModel = require('../../../models/advertisingpage.model');
exports.saveCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { advertisingpageid, title } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (title && title.trim() != '' && title != null) {
                if (advertisingpageid && advertisingpageid.trim() != '' && mongoose.Types.ObjectId.isValid(advertisingpageid)) {
                        let checkExist = await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(advertisingpageid) }, title : title }).lean();
                        if (checkExist == null) {
                            let updateobj = {
                                title: title,
                                updatedBy : new mongoose.Types.ObjectId(adminData._id)
                            };
                            await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findByIdAndUpdate(advertisingpageid, updateobj);
                            let updatedData = await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findById(advertisingpageid).lean();
                            return responseManager.onSuccess('Advertising page data updated successfully...', updatedData, res);
                        } else {
                            return responseManager.badrequest({ message: 'Advertising page already exist...!' }, res);
                        }
                } else {
                    let checkExist = await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).findOne({ title: title }).lean();
                    if (checkExist == null) {
                        let obj = {
                            title: title,
                            createdBy : new mongoose.Types.ObjectId(adminData._id),
                            updatedBy : new mongoose.Types.ObjectId(adminData._id)
                        };
                        let advertisingpageData = await primary.model(constants.MODELS.advertisingpages, advertisingpageModel).create(obj);
                        return responseManager.onSuccess('Advertising page added successfully...', advertisingpageData, res);
                    } else {
                        return responseManager.badrequest({ message: 'Advertising page already exist...!' }, res);
                    }
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid title...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
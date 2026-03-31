const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
exports.editCtrl = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { fullname, gender, country_code, mobile, country_wise_contact } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (fullname && fullname.trim() != '' && fullname != null) {
                if (country_code && country_code.trim() != '' && mobile && mobile.trim() != '') {
                    let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(userData._id) }, mobile: mobile, fake: { $ne: true } }).lean();
                    if (checkExist == null) {
                        let obj = {
                            fullname: fullname,
                            country_code: country_code,
                            mobile: mobile,
                            country_wise_contact: (country_wise_contact) ? country_wise_contact : userData.country_wise_contact,
                            gender: (gender) ? gender : userData.gender
                        }
                        await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                        let updateduser = await primary.model(constants.MODELS.users, userModel).findById(userData._id).select('profile_pic fullname email gender country_code country_wise_contact mobile base_currency').lean();
                        return responseManager.onSuccess('User details updated successfully...', updateduser, res);
                    } else {
                        return responseManager.badrequest({ message: 'User already exist with same mobile number...!' }, res);
                    }
                } else {
                    let obj = {
                        fullname: fullname,
                        gender: (gender) ? gender : userData.gender
                    }
                    await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(userData._id, obj);
                    let updateduser = await primary.model(constants.MODELS.users, userModel).findById(userData._id).select('profile_pic fullname email gender country_code country_wise_contact mobile base_currency').lean();
                    return responseManager.onSuccess('User details updated successfully...', updateduser, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid fullname...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
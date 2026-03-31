const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const helper = require('../../../utilities/helper');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
exports.saveadmin = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { adminid, name, email, password } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (name && name.trim() != '' && name != null) {
                if (email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
                    if (password && password.trim() != '' && password != null) {
                        if (adminid && adminid != null && mongoose.Types.ObjectId.isValid(adminid)) {
                            let ckeckemailExist = await primary.model(constants.MODELS.admin, adminModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(adminid) }, email: email }).lean();
                           if(ckeckemailExist == null){
                            password = await helper.PasswordEncryptor(password);
                            let obj = {
                                name: name,
                                email: email,
                                password: password,
                                updatedBy: new mongoose.Types.ObjectId(adminData._id)
                            };
                            await primary.model(constants.MODELS.admin, adminModel).findByIdAndUpdate(adminid,obj);
                            return responseManager.onSuccess('Staff data updated successfully...', 1, res);
                           }else{
                            return responseManager.badrequest({ message: 'Email already exist...!' }, res);
                           }
                        } else {
                            let checkExist = await primary.model(constants.MODELS.admin, adminModel).findOne({ email: email }).lean();
                            if (checkExist == null) {
                                password = await helper.PasswordEncryptor(password);
                                let obj = {
                                    name: name,
                                    email: email,
                                    password: password,
                                    createdBy: new mongoose.Types.ObjectId(adminData._id),
                                    updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                };
                                await primary.model(constants.MODELS.admin, adminModel).create(obj);
                                return responseManager.onSuccess('Staff added successfully...', 1, res);
                            } else {
                                return responseManager.badrequest({ message: 'Email already exist...!' }, res);
                            }
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid password...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid email...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid name...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
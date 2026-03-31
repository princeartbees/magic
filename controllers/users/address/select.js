const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const addressModel = require('../../../models/address.model');
exports.selectAddress = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { addressid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (addressid && addressid.trim() != '' && mongoose.Types.ObjectId.isValid(addressid)) {
                await primary.model(constants.MODELS.address, addressModel).findByIdAndUpdate(addressid, { select: true });
                await primary.model(constants.MODELS.address, addressModel).updateMany({ _id: { $ne: new mongoose.Types.ObjectId(addressid) }, createBy: new mongoose.Types.ObjectId(userData._id), status: true }, { select: false });
                return responseManager.onSuccess('Address select successfully...', 1, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid address to select...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const addressModel = require('../../../models/address.model');
exports.deleteAddress = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { addressid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (addressid && addressid.trim() != '' && mongoose.Types.ObjectId.isValid(addressid)) {
                let addressData = await primary.model(constants.MODELS.address, addressModel).findById(addressid).lean();
                await primary.model(constants.MODELS.address, addressModel).findByIdAndUpdate(addressid, { status: false });
                let alladdress = await primary.model(constants.MODELS.address, addressModel).find({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                if (addressData.select === true && alladdress.length >= 1) {
                    await primary.model(constants.MODELS.address, addressModel).findOneAndUpdate({ status: true, createBy: new mongoose.Types.ObjectId(userData._id) }, { select: true });
                }
                return responseManager.onSuccess('Address delete successfully...', 1, res);
            } else {
                return responseManager.badrequest({ message: 'Invalid address to delete...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
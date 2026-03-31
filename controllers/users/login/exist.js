const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
exports.userExist = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { email, mobile } = req.body;
    if (email && email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
        if (mobile && mobile.trim() != '') {
            let primary = mongoConnection.useDb(constants.DEFAULT_DB);
            let emailExist = await primary.model(constants.MODELS.users, userModel).findOne({ email: email, fake : {$ne : true} }).lean();
            let mobileExist = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: mobile, fake : {$ne : true} }).lean();
            if (emailExist && emailExist != null) {
                return responseManager.onSuccess('Your email already exist please login...!', { is_exist: true }, res);
            } else if (mobileExist && mobileExist != null) {
                return responseManager.onSuccess('Your mobile number already exist please login...!', { is_exist: true }, res);
            } else {
                return responseManager.onSuccess('User not Exist...', { is_exist: false }, res);
            }
        } else {
            return responseManager.badrequest({ message: 'Invalid mobile number...!' }, res);
        }
    } else {
        return responseManager.badrequest({ message: 'Invalid email...!' }, res);
    }
}
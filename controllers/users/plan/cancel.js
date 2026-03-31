const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const planModel = require('../../../models/plan.model');
exports.cancelplan = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.userId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if(userData && userData != null && userData.status === true){
            const {planid, reason} = req.body;
            if(planid && planid.trim() != '' && planid != null && mongoose.Types.ObjectId.isValid(planid)){
                if(reason && reason.trim() != '' && reason != null){
                    await primary.model(constants.MODELS.plans, planModel).findByIdAndUpdate(planid,{status : 'cancel', reason : reason});
                    let updateplanData = await primary.model(constants.MODELS.plans, planModel).findById(planid).lean();
                    return responseManager.onSuccess('Plan cancelled successfully...', updateplanData, res);
                }else{
                    return responseManager.badrequest({message : 'Invalid reason to cancel plan...!'}, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid planid...!'}, res);
            }
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}
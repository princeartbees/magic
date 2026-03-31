const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const variantModel = require('../../../models/variants.model');
exports.getpricerange = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (userData.base_currency === 'INR') {
                let minprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true }).sort({ perpcs_inr_grossamount: 1 }).limit(1).select('perpcs_inr_grossamount').lean();
                let maxprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true }).sort({ perpcs_inr_grossamount: -1 }).limit(1).select('perpcs_inr_grossamount').lean();
                let finalminprice = parseInt(minprice[0].perpcs_inr_grossamount - 1000);
                let finalmaxprice = parseInt(maxprice[0].perpcs_inr_grossamount + 1000);
                if (finalminprice < 0) {
                    finalminprice = 0;
                }
                let obj = {
                    finalminprice: finalminprice,
                    finalmaxprice: finalmaxprice
                };
                return responseManager.onSuccess('Price range...', obj, res);
            } else {
                let minprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true, internationalView: true }).sort({ perpcs_usd_grossamount: 1 }).limit(1).select('perpcs_usd_grossamount').lean();
                let maxprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true, internationalView: true }).sort({ perpcs_usd_grossamount: -1 }).limit(1).select('perpcs_usd_grossamount').lean();
                let finalminprice = parseInt(minprice[0].perpcs_usd_grossamount - 100);
                let finalmaxprice = parseInt(maxprice[0].perpcs_usd_grossamount + 100);
                if (finalminprice < 0) {
                    finalminprice = 0;
                }
                let obj = {
                    finalminprice: finalminprice,
                    finalmaxprice: finalmaxprice
                };
                return responseManager.onSuccess('Price range...', obj, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        if (req.country && req.country == 'IN') {
            let minprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true }).sort({ perpcs_inr_grossamount: 1 }).limit(1).select('perpcs_inr_grossamount').lean();
            let maxprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true }).sort({ perpcs_inr_grossamount: -1 }).limit(1).select('perpcs_inr_grossamount').lean();
            let finalminprice = parseInt(minprice[0].perpcs_inr_grossamount - 1000);
            let finalmaxprice = parseInt(maxprice[0].perpcs_inr_grossamount + 1000);
            if (finalminprice < 0) {
                finalminprice = 0;
            }
            let obj = {
                finalminprice: finalminprice,
                finalmaxprice: finalmaxprice
            };
            return responseManager.onSuccess('Price range...', obj, res);
        } else {
            let minprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true, internationalView: true }).sort({ perpcs_usd_grossamount: 1 }).limit(1).select('perpcs_usd_grossamount').lean();
            let maxprice = await primary.model(constants.MODELS.variant, variantModel).find({ status: true, internationalView: true }).sort({ perpcs_usd_grossamount: -1 }).limit(1).select('perpcs_usd_grossamount').lean();
            let finalminprice = parseInt(minprice[0].perpcs_usd_grossamount - 100);
            let finalmaxprice = parseInt(maxprice[0].perpcs_usd_grossamount + 100);
            if (finalminprice < 0) {
                finalminprice = 0;
            }
            let obj = {
                finalminprice: finalminprice,
                finalmaxprice: finalmaxprice
            };
            return responseManager.onSuccess('Price range...', obj, res);
        }
    }
}
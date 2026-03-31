const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const sizeModel = require('../../../models/sizes.model');
const async = require('async');
exports.getoneProduct = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { productid } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if(productid && productid != null && productid.trim() != '' && mongoose.Types.ObjectId.isValid(productid)){
              let productData = await primary.model(constants.MODELS.product, productModel).findById(productid).lean();
              if(productData && productData != null){
                let variantData = await primary.model(constants.MODELS.variant, variantModel).find({productId: new mongoose.Types.ObjectId(productid)}).populate(
                    {path: 'sizeId', model: primary.model(constants.MODELS.size, sizeModel), select: "size_name"}
                ).lean();
                productData.variantDetails = variantData;
                return responseManager.onSuccess('Product details...',productData,res);
              }else{
                return responseManager.badrequest({message : 'Invalid product id...!'}, res);
              }
            }else{
                return responseManager.badrequest({message : 'Invalid product id...!'}, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
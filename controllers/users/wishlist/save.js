const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const userModel = require('../../../models/users.model');
const wishlistModel = require('../../../models/wishlists.model');
const variantModel = require('../../../models/variants.model');
exports.saveWishList = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let {variantid} = req.body;
    if(req.token && mongoose.Types.ObjectId.isValid(req.token.userId)){
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if(userData && userData != null && userData.status === true){
            if(variantid && variantid.trim() != '' && variantid != null && mongoose.Types.ObjectId.isValid(variantid)){
                let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variantid).lean();
                if(variantData && variantData != null && variantData.status === true){
                    let wishlistData = await primary.model(constants.MODELS.wishlist, wishlistModel).findOne({createBy : new mongoose.Types.ObjectId(userData._id), status : true}).lean();
                    if(wishlistData && wishlistData != null){
                        if(wishlistData.variants.length > 0){
                            let exist = wishlistData.variants.some((obj) => obj.variantId.toString() === variantid.toString());
                            if(exist){
                                let updateData = wishlistData.variants.filter((obj) => obj.variantId.toString() != variantid.toString());
                                wishlistData.variants = updateData;
                                let updateWishlist = await primary.model(constants.MODELS.wishlist, wishlistModel).findByIdAndUpdate(wishlistData._id,wishlistData);
                                return responseManager.onSuccess('Product remove from wishlist...',1,res);
                            }else{
                                let updateobj = {
                                    variantId : new mongoose.Types.ObjectId(variantid),
                                    timestamp : parseInt(Date.now() + 19800000)
                                };
                                wishlistData.variants.push(updateobj);
                                let update = await primary.model(constants.MODELS.wishlist, wishlistModel).findByIdAndUpdate(wishlistData._id,wishlistData);
                                return responseManager.onSuccess('Product added in wishlist...',1,res);
                            }
                        }else{
                            let obj = {
                                variantId : new mongoose.Types.ObjectId(variantid),
                                timestamp : parseInt(Date.now() + 19800000)
                            };
                            wishlistData.variants.push(obj);
                            let update = await primary.model(constants.MODELS.wishlist, wishlistModel).findByIdAndUpdate(wishlistData._id,wishlistData);
                            return responseManager.onSuccess('Product added in wishlist...',1,res);
                        }
                    }else{
                        let obj = {
                            variants : [
                                {variantId : new mongoose.Types.ObjectId(variantid), timestamp : parseInt(Date.now() + 19800000)}
                            ],
                            createBy : new mongoose.Types.ObjectId(userData._id)
                        };
                        let newWishlist = await primary.model(constants.MODELS.wishlist, wishlistModel).create(obj);
                        return responseManager.onSuccess('Product added in wishlist...',1,res);
                    }
                }else{
                    return responseManager.badrequest({message : 'Invalid variant...'}, res);
                }
            }else{
                return responseManager.badrequest({message : 'Invalid variant...'}, res);
            }
        }else{
            return responseManager.unauthorisedRequest(res);
        }
    }else{
        return responseManager.unauthorisedRequest(res);
    }
}
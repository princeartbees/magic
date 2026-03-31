const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const subscriptionplanModel = require('../../../models/subscriptionplan.model');
const allowContentType = require('../../../utilities/content-types');
const awsCloud = require('../../../utilities/aws');
exports.savesubscriptionplan = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { planid, en_planname, gu_planname, hi_planname, mr_planname, inr_price, usd_price, quantity, delivery_number, duration, en_description, gu_description, hi_description, mr_description, planbenefits, discounttype, inr_discount, usd_discount, stage, tc, dimension_unit, productlength, width, height, weight_unit, weight } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (en_planname && en_planname.trim() != '' && en_planname != null) {
                if (gu_planname && gu_planname.trim() != '' && gu_planname != null) {
                    if (hi_planname && hi_planname.trim() != '' && hi_planname != null) {
                        if (mr_planname && mr_planname.trim() != '' && mr_planname != null) {
                            if (duration && duration.trim() != '' && (duration === '3months' || duration === '6months' || duration === '12months')) {
                                if (stage && stage.trim() != '' && (stage === 'stage1&2' || stage === 'stage3&4' || stage === 'stage5&6')) {
                                    if (planbenefits && planbenefits != '') {
                                        if (quantity) {
                                            if (delivery_number) {
                                                if (discounttype && discounttype.trim() != '' && (discounttype === '' || discounttype === 'percentage' || discounttype === 'amount')) {
                                                    if (dimension_unit && dimension_unit.trim() != '' && dimension_unit != null && dimension_unit != undefined) {
                                                        if (productlength && productlength.trim() != '' && productlength != null && productlength != undefined) {
                                                            if (width && width.trim() != '' && width != null && width != undefined) {
                                                                if (height && height.trim() != '' && height != null && height != undefined) {
                                                                    if (weight_unit && weight_unit.trim() != '' && weight_unit != null && weight_unit != undefined) {
                                                                        if (weight && weight.trim() != '' && weight != null && weight != undefined) {
                                                                            let discount_inr_per = 0.0;
                                                                            let discount_usd_per = 0.0;
                                                                            let discount_inr_amount = 0.0;
                                                                            let discounted_inr_amount = 0.0;
                                                                            let discount_usd_amount = 0.0;
                                                                            let discounted_usd_amount = 0.0;
                                                                            if (discounttype === 'percentage') {
                                                                                discount_inr_per = parseFloat(inr_discount);
                                                                                discount_usd_per = parseFloat(usd_discount);
                                                                                discount_inr_amount = parseFloat(parseFloat(parseFloat(parseFloat(inr_price) * parseFloat(inr_discount)) / 100).toFixed(2));
                                                                                discounted_inr_amount = parseFloat(parseFloat(parseFloat(inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
                                                                                discount_usd_amount = parseFloat(parseFloat(parseFloat(parseFloat(usd_price) * parseFloat(usd_discount)) / 100).toFixed(2));
                                                                                discounted_usd_amount = parseFloat(parseFloat(parseFloat(usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
                                                                            } else if (discounttype === 'amount') {
                                                                                let inrdiscountPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(inr_discount).toFixed(2)) / parseFloat(parseFloat(inr_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                let usddiscountPer = parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(parseFloat(usd_discount).toFixed(2)) / parseFloat(parseFloat(usd_price).toFixed(2))).toFixed(2)) * 100).toFixed(2));
                                                                                discount_inr_per = parseFloat(inrdiscountPer);
                                                                                discount_usd_per = parseFloat(usddiscountPer);
                                                                                discount_inr_amount = parseFloat(parseFloat(inr_discount).toFixed(2));
                                                                                discounted_inr_amount = parseFloat(parseFloat(parseFloat(inr_price) - parseFloat(discount_inr_amount)).toFixed(2));
                                                                                discount_usd_amount = parseFloat(parseFloat(usd_discount).toFixed(2));
                                                                                discounted_usd_amount = parseFloat(parseFloat(parseFloat(usd_price) - parseFloat(discount_usd_amount)).toFixed(2));
                                                                            }
                                                                            if (planid && planid.trim() != '' && planid != null && mongoose.Types.ObjectId.isValid(planid)) {
                                                                                let checkExist = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ _id: { $ne: new mongoose.Types.ObjectId(planid) }, stage: stage }).lean();
                                                                                if (checkExist == null) {
                                                                                    if (req.file) {
                                                                                        if (req.file.mimetype) {
                                                                                            if (allowContentType.imagearray.includes(req.file.mimetype)) {
                                                                                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                                                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                                                                    let update = await awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'subscriptionplan');
                                                                                                    let obj = {
                                                                                                        en_planname: en_planname,
                                                                                                        gu_planname: gu_planname,
                                                                                                        hi_planname: hi_planname,
                                                                                                        mr_planname: mr_planname,
                                                                                                        plan_image: update.data.Key,
                                                                                                        quantity: quantity,
                                                                                                        delivery_number: delivery_number,
                                                                                                        duration: duration,
                                                                                                        en_description: (en_description && en_description.trim() != '') ? en_description : '',
                                                                                                        gu_description: (gu_description && gu_description.trim() != '') ? gu_description : '',
                                                                                                        hi_description: (hi_description && hi_description.trim() != '') ? hi_description : '',
                                                                                                        mr_description: (mr_description && mr_description.trim() != '') ? mr_description : '',
                                                                                                        planbenefits: JSON.parse(planbenefits),
                                                                                                        stage: stage,
                                                                                                        inr_price: inr_price,
                                                                                                        usd_price: usd_price,
                                                                                                        discount_type: discounttype,
                                                                                                        discount_inr_per: discount_inr_per,
                                                                                                        discount_usd_per: discount_usd_per,
                                                                                                        discount_inr_amount: discount_inr_amount,
                                                                                                        discount_usd_amount: discount_usd_amount,
                                                                                                        discounted_inr_amount: discounted_inr_amount,
                                                                                                        discounted_usd_amount: discounted_usd_amount,
                                                                                                        dimension_unit: dimension_unit,
                                                                                                        productlength: productlength,
                                                                                                        width: width,
                                                                                                        height: height,
                                                                                                        weight_unit: weight_unit,
                                                                                                        weight: weight,
                                                                                                        tc: (tc && tc.trim() != '') ? tc : '',
                                                                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                                                                    };
                                                                                                    await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findByIdAndUpdate(planid, obj);
                                                                                                    let subscriptionplanData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findById(planid).lean();
                                                                                                    return responseManager.onSuccess('Subscription plan updated successfully...', subscriptionplanData, res);
                                                                                                } else {
                                                                                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                                                                                }
                                                                                            } else {
                                                                                                return responseManager.badrequest({ message: 'Only image file allow..!' }, res);
                                                                                            }
                                                                                        } else {
                                                                                            return responseManager.badrequest({ message: 'Please select valid file for product..!' }, res);
                                                                                        }
                                                                                    } else {
                                                                                        let obj = {
                                                                                            en_planname: en_planname,
                                                                                            gu_planname: gu_planname,
                                                                                            hi_planname: hi_planname,
                                                                                            mr_planname: mr_planname,
                                                                                            quantity: quantity,
                                                                                            delivery_number: delivery_number,
                                                                                            duration: duration,
                                                                                            en_description: (en_description && en_description.trim() != '') ? en_description : '',
                                                                                            gu_description: (gu_description && gu_description.trim() != '') ? gu_description : '',
                                                                                            hi_description: (hi_description && hi_description.trim() != '') ? hi_description : '',
                                                                                            mr_description: (mr_description && mr_description.trim() != '') ? mr_description : '',
                                                                                            planbenefits: JSON.parse(planbenefits),
                                                                                            stage: stage,
                                                                                            inr_price: inr_price,
                                                                                            usd_price: usd_price,
                                                                                            discount_type: discounttype,
                                                                                            discount_inr_per: discount_inr_per,
                                                                                            discount_usd_per: discount_usd_per,
                                                                                            discount_inr_amount: discount_inr_amount,
                                                                                            discount_usd_amount: discount_usd_amount,
                                                                                            discounted_inr_amount: discounted_inr_amount,
                                                                                            discounted_usd_amount: discounted_usd_amount,
                                                                                            dimension_unit: dimension_unit,
                                                                                            productlength: productlength,
                                                                                            width: width,
                                                                                            height: height,
                                                                                            weight_unit: weight_unit,
                                                                                            weight: weight,
                                                                                            tc: (tc && tc.trim() != '') ? tc : '',
                                                                                            updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                                                        };
                                                                                        await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findByIdAndUpdate(planid, obj);
                                                                                        let subscriptionplanData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findById(planid).lean();
                                                                                        return responseManager.onSuccess('Subscription plan updated successfully...', subscriptionplanData, res);
                                                                                    }
                                                                                } else {
                                                                                    return responseManager.badrequest({ message: 'Plan exist with same stage...!' }, res);
                                                                                }
                                                                            } else {
                                                                                let checkExist = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).findOne({ stage: stage }).lean();
                                                                                if (checkExist == null) {
                                                                                    if (req.file) {
                                                                                        if (req.file.mimetype) {
                                                                                            if (allowContentType.imagearray.includes(req.file.mimetype)) {
                                                                                                let sizeOfImageInMB = parseFloat(parseFloat(req.file.size) / 1048576);
                                                                                                if (sizeOfImageInMB <= process.env.MAX_UPLOAD_SIZE_IMAGE) {
                                                                                                    let uploadresult = await awsCloud.saveToS3(req.file.buffer, req.token.adminId.toString(), req.file.mimetype, 'subscriptionplan');
                                                                                                    let obj = {
                                                                                                        en_planname: en_planname,
                                                                                                        gu_planname: gu_planname,
                                                                                                        hi_planname: hi_planname,
                                                                                                        mr_planname: mr_planname,
                                                                                                        plan_image: uploadresult.data.Key,
                                                                                                        quantity: quantity,
                                                                                                        delivery_number: delivery_number,
                                                                                                        duration: duration,
                                                                                                        en_description: (en_description && en_description.trim() != '') ? en_description : '',
                                                                                                        gu_description: (gu_description && gu_description.trim() != '') ? gu_description : '',
                                                                                                        hi_description: (hi_description && hi_description.trim() != '') ? hi_description : '',
                                                                                                        mr_description: (mr_description && mr_description.trim() != '') ? mr_description : '',
                                                                                                        planbenefits: JSON.parse(planbenefits),
                                                                                                        stage: stage,
                                                                                                        inr_price: inr_price,
                                                                                                        usd_price: usd_price,
                                                                                                        discount_type: discounttype,
                                                                                                        discount_inr_per: discount_inr_per,
                                                                                                        discount_usd_per: discount_usd_per,
                                                                                                        discount_inr_amount: discount_inr_amount,
                                                                                                        discount_usd_amount: discount_usd_amount,
                                                                                                        discounted_inr_amount: discounted_inr_amount,
                                                                                                        discounted_usd_amount: discounted_usd_amount,
                                                                                                        dimension_unit: dimension_unit,
                                                                                                        productlength: productlength,
                                                                                                        width: width,
                                                                                                        height: height,
                                                                                                        weight_unit: weight_unit,
                                                                                                        weight: weight,
                                                                                                        tc: (tc && tc.trim() != '') ? tc : '',
                                                                                                        createdBy: new mongoose.Types.ObjectId(adminData._id),
                                                                                                        updatedBy: new mongoose.Types.ObjectId(adminData._id)
                                                                                                    };
                                                                                                    let subscriptionplanData = await primary.model(constants.MODELS.subscriptionplans, subscriptionplanModel).create(obj);
                                                                                                    return responseManager.onSuccess('Subscription plan added successfully...', subscriptionplanData, res);
                                                                                                } else {
                                                                                                    return responseManager.badrequest({ message: 'file must be less then or equal ' + process.env.MAX_UPLOAD_SIZE_IMAGE + 'MB, please try again...!' }, res);
                                                                                                }
                                                                                            } else {
                                                                                                return responseManager.badrequest({ message: 'Only image file allow..!' }, res);
                                                                                            }
                                                                                        } else {
                                                                                            return responseManager.badrequest({ message: 'Please select valid file for product..!' }, res);
                                                                                        }
                                                                                    } else {
                                                                                        return responseManager.badrequest({ message: 'Please select product Image...!' }, res);
                                                                                    }
                                                                                } else {
                                                                                    return responseManager.badrequest({ message: 'Plan exist with same stage...!' }, res);
                                                                                }
                                                                            }
                                                                        } else {
                                                                            return responseManager.badrequest({ message: 'Invalid weight...!' }, res);
                                                                        }
                                                                    } else {
                                                                        return responseManager.badrequest({ message: 'Invalid weight unit...!' }, res);
                                                                    }
                                                                } else {
                                                                    return responseManager.badrequest({ message: 'Invalid height...!' }, res);
                                                                }
                                                            } else {
                                                                return responseManager.badrequest({ message: 'Invalid width...!' }, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Invalid productlength...!' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Invalid dimension unit...!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Invalid discount type...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Invalid delivery month...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Invalid quantity to add or update plan...!' }, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Invalid planbenefits...!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Invalid stage, please enter valid stage...!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Invalid duration, please enter valid duration...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Invalid plan name in marathi...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Invalid plan name in hindi...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Invalid plan name in gujarati...!' }, res);
                }
                // if(product_title && product_title.trim() != '' && product_title != null){

                // }else{
                //     return responseManager.badrequest({message : 'Invalid product title...!'}, res);
                // }
            } else {
                return responseManager.badrequest({ message: 'Invalid plan name in english...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
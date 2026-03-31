const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const invoicesettingModel = require('../../../models/invoicesettings.model');
exports.saveInvoice = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { invoicesettingId, company_name, company_email, company_address, bank_name, bank_ifsc, bank_account_no, pancard_no, gst_no, support_mobile, support_email, tc } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            if (company_name && company_name.trim() != '') {
                if (company_email && company_email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(company_email)) {
                    if(company_address && company_address.trim() != ''){
                        if (bank_name && bank_name.trim() != '') {
                            if (bank_ifsc && bank_ifsc.trim() != '') {
                                if (bank_account_no && Number.isInteger(bank_account_no)) {
                                    if (pancard_no && pancard_no.trim() != '') {
                                        if (gst_no && gst_no.trim() != '') {
                                            if (support_mobile && support_mobile.trim() != '') {
                                                if (support_email && support_email.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(support_email)) {
                                                    if (tc && tc.trim() != '' && tc.length <= 200) {
                                                        if (invoicesettingId && invoicesettingId.trim() != '' && mongoose.Types.ObjectId.isValid(invoicesettingId)) {
                                                            let invoicesettingData = await primary.model(constants.MODELS.invoicesetting, invoicesettingModel).findById(invoicesettingId).lean();
                                                            if (invoicesettingData && invoicesettingData != null) {
                                                                let obj = {
                                                                    company_name: company_name,
                                                                    company_email: company_email,
                                                                    company_address : company_address,
                                                                    bank_name: bank_name,
                                                                    bank_ifsc: bank_ifsc,
                                                                    bank_account_no: bank_account_no,
                                                                    pancard_no: pancard_no,
                                                                    gst_no: gst_no,
                                                                    support_mobile: support_mobile,
                                                                    support_email: support_email,
                                                                    tc: tc,
                                                                    updateBy: new mongoose.Types.ObjectId(adminData._id)
                                                                };
                                                                let update = await primary.model(constants.MODELS.invoicesetting, invoicesettingModel).findByIdAndUpdate(invoicesettingId, obj);
                                                                return responseManager.onSuccess('Invoicesetting details updated successfully...', 1, res);
                                                            } else {
                                                                return responseManager.badrequest({ message: 'Invalid invoicesettingId...' }, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Invalid invoicesettingId...' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Please provide terms & conditions less then 200 word..!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Please enter valid support_email..!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Please enter valid support_mobile..!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Please enter valid GSTIN_no..!' }, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Please enter valid pancard_no..!' }, res);
                                    }
                                } else {
                                    return responseManager.badrequest({ message: 'Please enter valid bank_account_no..!' }, res);
                                }
                            } else {
                                return responseManager.badrequest({ message: 'Please enter valid bank_IFSC...!' }, res);
                            }
                        } else {
                            return responseManager.badrequest({ message: 'Please enter valid bank_name...!' }, res);
                        }
                    }else{
                        return responseManager.badrequest({message : 'Invalid company_address...!'}, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Please enter valid company_email...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Please enter company_name...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}

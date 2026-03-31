const https = require('https');
let mongoose = require('mongoose');
let mongoConnection = require('../../../utilities/connection');
let constants = require('../../../utilities/constants');
let responseManager = require('../../../utilities/responseManager');
let userModel = require('../../../models/users.model');
let addressModel = require('../../../models/address.model');
let axios = require('axios');
const agent = new https.Agent({
    rejectUnauthorized: false
});
exports.save = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { addressId, addresstype, fullname, country_code, mobile, alternate_country_code, alternate_phone, alternate_country_wise_contact, country_wise_contact, building, sector, land_mark, pincode, city, state, country } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.userId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let userData = await primary.model(constants.MODELS.users, userModel).findById(req.token.userId).lean();
        if (userData && userData != null && userData.status === true) {
            if (addresstype && addresstype.trim() != '' && (addresstype === 'Home' || addresstype === 'Office' || addresstype === 'Other')) {
                if (fullname && fullname.trim() != '' && fullname != null && fullname != undefined && fullname.length > 3) {
                    if (country_code && country_code.trim() != '') {
                        if (mobile && mobile.trim() != '' && mobile != null) {
                                    if (building && building.trim() != '' && building != null) {
                                        if (pincode && !(isNaN(pincode))) {
                                            let url = process.env.POSTAL_PINCODE_API + pincode;
                                            let pincodeData = await axios.get(url, { httpsAgent: agent });
                                            if (pincodeData && pincodeData.status === 200 && pincodeData.data[0].Status == 'Success' && pincodeData.data[0].PostOffice != null && pincodeData.data[0].PostOffice.length > 0) {
                                                if (city && city.trim() != '' && city != null) {
                                                    if (state && state.trim() != '' && state != null) {
                                                        if (country && country.trim() != '' && country != null) {
                                                            let alladdress = await primary.model(constants.MODELS.address, addressModel).find({ createBy: new mongoose.Types.ObjectId(userData._id), status: true }).lean();
                                                            if (addressId && addressId.trim() != '' && addressId != null && mongoose.Types.ObjectId.isValid(addressId)) {
                                                                let addressData = await primary.model(constants.MODELS.address, addressModel).findById(addressId).lean();
                                                                if (addressData && addressData != null) {
                                                                    let updateObj = {
                                                                        addresstype: addresstype,
                                                                        fullname: fullname,
                                                                        country_code: country_code,
                                                                        mobile: mobile,
                                                                        alternate_country_code : (alternate_country_code && alternate_country_code.trim() != '') ? alternate_country_code : "",
                                                                        alternate_phone: (alternate_phone && alternate_phone.trim() != '') ? alternate_phone : "",
                                                                        alternate_country_wise_contact: (alternate_country_wise_contact && Object.keys(alternate_country_wise_contact).length > 0) ? alternate_country_wise_contact : {},
                                                                        country_wise_contact: (country_wise_contact && Object.keys(country_wise_contact).length > 0) ? country_wise_contact : {},
                                                                        building: building,
                                                                        sector: (sector && sector.trim() != '') ? sector : '',
                                                                        land_mark: (land_mark && land_mark.trim() != '') ? land_mark : '',
                                                                        pincode: pincode.toString(),
                                                                        city: city,
                                                                        state: state,
                                                                        country: country
                                                                    };
                                                                    await primary.model(constants.MODELS.address, addressModel).findByIdAndUpdate(addressData._id, updateObj);
                                                                    return responseManager.onSuccess('Address details updated successfully...', 1, res);
                                                                } else {
                                                                    return responseManager.badrequest({ message: 'Invalid address details to update...' }, res);
                                                                }
                                                            } else {
                                                                let obj = {
                                                                    addresstype: addresstype,
                                                                    fullname: fullname,
                                                                    country_code: country_code,
                                                                    mobile: mobile,
                                                                    alternate_country_code : (alternate_country_code && alternate_country_code.trim() != '') ? alternate_country_code : "",
                                                                    alternate_phone: (alternate_phone && alternate_phone.trim() != '') ? alternate_phone : "",
                                                                    alternate_country_wise_contact: (alternate_country_wise_contact && Object.keys(alternate_country_wise_contact).length > 0) ? alternate_country_wise_contact : {},
                                                                    country_wise_contact: (country_wise_contact && Object.keys(country_wise_contact).length > 0) ? country_wise_contact : {},
                                                                    building: building,
                                                                    sector: (sector && sector.trim() != '') ? sector : '',
                                                                    land_mark: (land_mark && land_mark.trim() != '') ? land_mark : '',
                                                                    pincode: pincode.toString(),
                                                                    city: city,
                                                                    state: state,
                                                                    country: country,
                                                                    select: (alladdress.length < 1) ? true : false,
                                                                    createBy: new mongoose.Types.ObjectId(userData._id)
                                                                };
                                                                let newAddress = await primary.model(constants.MODELS.address, addressModel).create(obj);
                                                                return responseManager.onSuccess('Address added successfully...', 1, res);
                                                            }
                                                        } else {
                                                            return responseManager.badrequest({ message: 'Please enter country name...!' }, res);
                                                        }
                                                    } else {
                                                        return responseManager.badrequest({ message: 'Please enter state name...!' }, res);
                                                    }
                                                } else {
                                                    return responseManager.badrequest({ message: 'Please enter city name...!' }, res);
                                                }
                                            } else {
                                                return responseManager.badrequest({ message: 'Please enter valid pincode...!' }, res);
                                            }
                                        } else {
                                            return responseManager.badrequest({ message: 'Please enter valid pincode...!' }, res);
                                        }
                                    } else {
                                        return responseManager.badrequest({ message: 'Please enter building name...!' }, res);
                                    }
                        } else {
                            return responseManager.badrequest({ message: 'Please enter valid mobile number...!' }, res);
                        }
                    } else {
                        return responseManager.badrequest({ message: 'Please enter valid country_code...!' }, res);
                    }
                } else {
                    return responseManager.badrequest({ message: 'Please enter valid fullname...!' }, res);
                }
            } else {
                return responseManager.badrequest({ message: 'Invalid address type...!' }, res);
            }
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
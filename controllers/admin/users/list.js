const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const adminModel = require('../../../models/admins.model');
const userModel = require('../../../models/users.model');
const addressModel = require('../../../models/address.model');
const helper = require('../../../utilities/helper');
const AwsCloud = require('../../../utilities/aws');
const jsonexcel = require('exceljs');
const fs = require('fs');
const excelFileName = 'downloadFiles/report.xlsx';
const async = require('async');
exports.withPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { page, limit, search, status, currency, user_from } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            let query = {};
            if (status === true) {
                filter.status = true;
            } else if (status === false) {
                filter = {
                    $or: [{ status: false }, { email_verified: false }]
                }
            }
            if (currency && currency != 'ALL') {
                if (currency === 'INR') {
                    query.base_currency = 'INR';
                } else if (currency === 'USD') {
                    query.base_currency = 'USD';
                }
            }
            if (user_from && user_from != 'All') {
                if (user_from === 'Mobile') {
                    query.user_from = 'Mobile';
                } else if (user_from === 'Web') {
                    query.user_from = 'Web';
                }
            }
            let totalUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({}));
            let activeUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true }));
            let inactiveUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ $or: [{ status: false }, { email_verified: false }] }));
            let inrUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true, base_currency: 'INR' }));
            let usdUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true, base_currency: 'USD' }));
            primary.model(constants.MODELS.users, userModel).paginate({
                $or: [
                    { fullname: { '$regex': new RegExp(search, "i") } },
                    { email: { '$regex': new RegExp(search, "i") } },
                    { gender: { '$regex': new RegExp(search, "i") } },
                    { base_currency: { '$regex': new RegExp(search, "i") } },
                ],
                ...filter,
                ...query
            }, {
                page,
                limit: parseInt(limit),
                select: 'profile_pic fullname email country_code mobile gender status base_currency',
                sort: { _id: -1 },
                lean: true
            }).then((userlist) => {
                userlist.totalUsers = totalUsers;
                userlist.activeUsers = activeUsers;
                userlist.inactiveUsers = inactiveUsers;
                userlist.inrUsers = inrUsers;
                userlist.usdUsers = usdUsers;
                return responseManager.onSuccess('User list...', userlist, res);
            }).catch((error) => {
                return responseManager.onError(error, res);
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.withOutPagination = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    let { search, status, currency } = req.body;
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let filter = {};
            let query = {};
            if (status === true) {
                filter.status = true;
            } else if (status === false) {
                filter = {
                    $or: [{ status: false }, { email_verified: false }]
                }
            }
            if (currency && currency != 'All') {
                if (currency === 'INR') {
                    query.base_currency = 'INR';
                } else if (currency === 'USD') {
                    query.base_currency = 'USD';
                }
            }
            let userlist = await primary.model(constants.MODELS.users, userModel).find({
                $or: [
                    { fullname: { '$regex': new RegExp(search, "i") } },
                    { email: { '$regex': new RegExp(search, "i") } },
                    { gender: { '$regex': new RegExp(search, "i") } },
                    { base_currency: { '$regex': new RegExp(search, "i") } },
                ],
                ...filter,
                ...query
            }).select('profile_pic fullname email country_code mobile gender status base_currency').sort({ _id: -1 }).lean();
            let totalUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({}));
            let activeUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true }));
            let inactiveUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ $or: [{ status: false }, { email_verified: false }] }));
            let inrUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true, base_currency: 'INR' }));
            let usdUsers = parseInt(await primary.model(constants.MODELS.users, userModel).countDocuments({ status: true, email_verified: true, base_currency: 'USD' }));
            let obj = {
                userlist: userlist,
                totalUsers: totalUsers,
                activeUsers: activeUsers,
                inactiveUsers: inactiveUsers,
                inrUsers: inrUsers,
                usdUsers: usdUsers
            }
            return responseManager.onSuccess('User list...', obj, res);
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
};
exports.exportsuserlist = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.token && mongoose.Types.ObjectId.isValid(req.token.adminId)) {
        let primary = mongoConnection.useDb(constants.DEFAULT_DB);
        let adminData = await primary.model(constants.MODELS.admin, adminModel).findById(req.token.adminId).lean();
        if (adminData && adminData != null && adminData.status === true) {
            let allusers = await primary.model(constants.MODELS.users, userModel).find({fake : {$ne : true}}).sort({_id : -1}).lean();
            var ext = 'xlsx';
            var date = new Date();
            var timestamp = date.getTime().toString();
            const fileName = 'usersReport/' + 'DOC' + '/usersReport-' + helper.makeid(3) + timestamp + '.' + ext;
            const workbook = new jsonexcel.Workbook();
            const sheet1 = workbook.addWorksheet('usersReport');
            sheet1.columns = [
                {
                    header: 'User Name',
                    key: 'fullname',
                    width: 30
                },
                {
                    header: 'Email',
                    key: 'email',
                    width: 50
                },
                {
                    header: 'Mobile',
                    key: 'mobile',
                    width: 20
                },
                {
                    header: 'Gender',
                    key: 'gender',
                    width: 20
                },
                {
                    header: 'Currency',
                    key: 'base_currency',
                    width: 20
                },
                {
                    header: 'Address',
                    key: 'address',
                    width: 100
                }
            ];
            async.forEachSeries(allusers, (user, next_user) => {
                (async () => {
                    let addressData = await primary.model(constants.MODELS.address, addressModel).findOne({ createBy: new mongoose.Types.ObjectId(user._id), select: true, status : true }).lean();
                    let useraddress = "";
                    if (addressData && addressData != null) {
                        useraddress += addressData.building + ' ' + addressData.sector + ' ' + addressData.land_mark + ' ' + addressData.city + ' ' + addressData.state + ' ' + addressData.country + ' ' + addressData.pincode;
                    }
                    let obj = {
                        fullname : user.fullname,
                        email : user.email,
                        mobile : (user.mobile && user.mobile.trim() != '') ? user.mobile : '',
                        gender : (user.gender && user.gender.trim() != '') ? user.gender : '',
                        base_currency : user.base_currency,
                        address : (useraddress && useraddress.trim() != '') ? useraddress : ''
                    };
                    sheet1.addRow(obj);
                    next_user();
                })().catch((error) => {
                    return responseManager.onError(error, res);
                });
            }, () => {
                workbook.xlsx.writeFile(excelFileName).then(() => {
                    var data = fs.readFileSync(excelFileName);
                    if (data) {
                        AwsCloud.saveToS3withFileName(data, req.token.adminId.toString(), 'application/vnd.ms-excel', fileName).then((fileresponse) => {
                            return responseManager.onSuccess('file added successfully', fileresponse.data.Key, res);
                        }).catch((err) => {
                            return responseManager.onError(err, res);
                        });
                    }
                });
            });
        } else {
            return responseManager.unauthorisedRequest(res);
        }
    } else {
        return responseManager.unauthorisedRequest(res);
    }
}
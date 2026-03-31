// const _ = require("lodash");
// const mongoose = require('mongoose');
// const mongoConnection = require('../../../utilities/connection');
// const constants = require('../../../utilities/constants');
// const responseManager = require('../../../utilities/responseManager');
// const adminModel = require('../../../models/admins.model');
// const dtdcpincodesModel = require('../../../models/dtdcpincodes.model');
// const jsonexcel = require('exceljs');
// const fs = require('fs');
// const xlsx = require('xlsx');
// const async = require('async');
// exports.importpincode = async (req, res) => {
//     res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
//     res.setHeader('Access-Control-Allow-Origin', '*');
//     const primary = mongoConnection.useDb(constants.DEFAULT_DB);
//     if (req.file) {
//         const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
//         const sheetName = workbook.SheetNames[0];
//         const excelData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]).map(row => _.mapKeys(row, (value, key) => key.trim().toString()));
//         async.forEachSeries(excelData, (pincodeobj, next_pincodeobj) => {
//             (async () => {
//                 if(pincodeobj && pincodeobj != null && pincodeobj != undefined && pincodeobj.COD && pincodeobj.COD === "Y"){
//                     let obj = {
//                         source_city: pincodeobj["SOURCE CITY"],
//                         pincode: pincodeobj["DESTINATION PINCODE"],
//                         city: pincodeobj["CITY"],
//                         state: pincodeobj["STATE"],
//                         dest_region: pincodeobj["DEST. REGION"],
//                         zone: pincodeobj["ZONE"],
//                         createdBy: new mongoose.Types.ObjectId(req.token.adminId),
//                         createdAtTimestamp: Date.now()
//                     }
//                     await primary.model(constants.MODELS.dtdcpincodes, dtdcpincodesModel).create(obj);
//                 }
//                 next_pincodeobj();
//             })().catch((error) => {
//                 return responseManager.onError(error, res);
//             });
//         }, () => {
//             return responseManager.onSuccess('Pincode import successfully...', 1, res);
//         });
//     } else {
//         return responseManager.badrequest({ message: 'Invalid file type only excel file allow, please try again with valid file...!' }, res);
//     }
// };
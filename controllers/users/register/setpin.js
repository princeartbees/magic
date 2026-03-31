const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const userModel = require('../../../models/users.model');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const nodemailer = require('nodemailer');
exports.setpin = async (req, res) => {
   res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
   res.setHeader('Access-Control-Allow-Origin', '*');
   const { email_or_mobile, pin } = req.body;
   let primary = mongoConnection.useDb(constants.DEFAULT_DB);
   var mobileregExp = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
   if (pin && pin.trim() != '' && pin != null && pin.length === 4) {
      if (email_or_mobile && email_or_mobile.trim() != '' && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email_or_mobile)) {
         let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ email: email_or_mobile, fake: { $ne: true } }).lean();
         if (checkExist && checkExist != null && checkExist.status === true) {
            if (checkExist && checkExist != null && checkExist.email_verified === true) {
               let enpin = await helper.PasswordEncryptor(pin);
               let channelId = checkExist._id.toString() + '_' + checkExist.mobile.toString();
               await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(checkExist._id, { pin: enpin, channel_id: channelId });
               let productData = await primary.model(constants.MODELS.product, productModel).findOne({ status: true, iscombo: false }).lean();
               let variantData;
               if (productData && productData != null) {
                  variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productData._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
               } else {
                  variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
               }
               let productimage = process.env.AWS_BUCKET_URI + variantData.productId.bannerImage;
               let productname = variantData.productId.en_product_name;
               let inr_price = (checkExist.base_currency === 'USD') ? variantData.usd_price : variantData.inr_price;
               let inr_gross_amount = (checkExist.base_currency === 'USD') ? variantData.usd_gross_amount : variantData.inr_gross_amount;
               let currencysymbol = (checkExist.base_currency && checkExist.base_currency === 'USD') ? '$' : '₹'
               let productlink = "https://magicshaircare.com/shop/productdetail/" + variantData.search_tag;

               const html = `<!DOCTYPE html>
                    <html lang="en">
                       <head>
                          <title>Welcome To Magics Hair Care</title>
                          <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                          <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                          <link rel="preconnect" href="https://fonts.googleapis.com">
                          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                          <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                          <link rel="preconnect" href="https://fonts.googleapis.com">
                          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                          <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                          <style>
                             * {
                             box-sizing: border-box;
                             }
                             body {
                             margin: 0;
                             padding: 0;
                             font-family: 'Poppins', sans-serif;
                             }
                             h1{
                             font-style: normal;
                             font-weight: 500;
                             font-size: 38px;
                             line-height: 52px;
                             color: #FFFFFF;
                             }
                             h2{
                             font-weight: 700;
                             font-size: 18.5px;
                             line-height: 28px;
                             letter-spacing: 0.02em;
                             color: #151536;
                             margin: 0;
                             }
                             h3{
                             font-weight: 500;
                             font-size: 17px;
                             line-height: 26px;
                             text-align: justify;
                             letter-spacing: -0.01em;
                             color: #000000;
                             }
                             ul {
                             padding: 0;
                             list-style: none;
                             margin: 0;
                             }
                             ul li{
                             font-weight: 500;
                             font-size: 18px;
                             line-height: 27px;
                             text-align: justify;
                             letter-spacing: 0.02em;
                             color: #151536;
                             display: flex;
                             align-items: center;
                             }
                             span.dots {
                             width: 10px;
                             height: 10px;
                             background-color: #3E6227;
                             display: block;
                             border-radius: 50%;
                             margin-right: 10px;
                             }
                             a{
                             color: #3271DB;
                             text-decoration: none;
                             }
                             p{
                             font-weight: 500;
                             font-size: 18px;
                             line-height: 29px;
                             text-align: justify;
                             letter-spacing: 0.03em;
                             color: #151536;
                             }
                             .p{
                             font-weight: 300;
                             font-size: 16px;
                             line-height: 24px;
                             text-align: justify;
                             letter-spacing: 0.02em;
                             color: #151536
                             }
                             .p-3{
                             font-weight: 500;
                             font-size: 16px;
                             line-height: 24px;
                             text-align: justify;
                             color: #898989;
                             }
                             .more{
                             font-weight: 600;
                             font-size: 18px;
                             line-height: 25px;
                             text-decoration-line: underline;
                             color: #0A0A0B;
                             text-align: center;
                             display: block;
                             font-family: 'Nunito', sans-serif;
                             }
                          </style>
                       </head>
                       <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                          <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                             <tbody>
                                <tr>
                                   <td>
                                      <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody style="background-color: #3E6227; padding: 32px 0px 32px 0; display: block;">
                                                        <tr>
                                                           <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: left; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                              <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                 <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                              </a>
                                                              <h1 style="margin-bottom: 12px; margin-top: 20px;">Welcome to Magics Hair Care! 🌿 Transform Your Hair with Nature's Best</h1>
                                                              <a style="padding: 8px 20px; border-radius: 50px; background-color: #FFFFFF; font-size: 18px; color: #3E6227;display: inline-block;" href="https://magicshaircare.com/">visit now</a>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              width="100%">
                                                              <p style="color: #000;">Hey,  ${(checkExist.fullname &&
                     checkExist.fullname != '') ? checkExist.fullname : ''}</p>
                                                              <p>Thank you for joining the Magics Hair Care family! We're thrilled to be part of your hair care journey.</p>
                                                              <p>Our Ayurvedic shampoo mix powder is crafted with the finest ingredients from nature to give your hair the care it deserves. Whether you're new to Ayurveda or a seasoned enthusiast, we’re here to help you achieve healthy, vibrant hair.</p>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-3" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                              width="33.333333333333336%">
                                                              <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                 <tr>
                                                                    <td>
                                                                       <h2>✨ What to Expect from Us:</h2>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                              <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                 role="presentation"
                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                 <tr>
                                                                    <td class="pad"
                                                                       >
                                                                       <ul>
                                                                          <li>
                                                                             <span class="dots"></span>
                                                                             <span>Exclusive offers on our products</span>
                                                                          </li>
                                                                          <li>
                                                                             <span class="dots"></span>
                                                                             <span>Tips on natural hair care</span>
                                                                          </li>
                                                                          <li>
                                                                             <span class="dots"></span>
                                                                             <span>Special promotions tailored just for you</span>
                                                                          </li>
                                                                       </ul>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-5" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto;"
                                         width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto; border-radius: 0; color: #000000; width: 540px; margin-top: 30px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                              width="50%">
                    
                                                              <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                 role="presentation"
                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                 <tr>
                                                                    <td style="padding-right: 20px;">
                                                                       <p>Be sure to explore our product range, including our <b>combo packs</b>, designed for individuals, couples, and families. We believe great hair should be easy to achieve.</p>
                                                                    </td>
                                                                    <td>
                                                                       <a href="https://magicshaircare.com/" class="inline-block">
                                                                          <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/products/Image/IMG/IMG-9515094413339076.jpeg" width="200px" alt="comos">
                                                                       </a>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              width="100%">
                                                              <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                 role="presentation"
                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                 <tr>
                                                                    <td style="margin-top: 39px;display: block;">
                                                                       <p style="margin: 0; margin-bottom: 15px;">Stay tuned, and welcome aboard! 💚</p>
                                                                    </td>
                                                                 </tr>
                    
                                                                 <tr>
                                                                    <td>
                                                                       <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word; background-color: #F2F2F2;padding: 10px;border-radius: 10px;" width="100%">
                                                                          <tbody>
                                                                                <tr>
                                                                                   <td style="width: 30%; padding: 10px; background-color: #fff;border-radius: 10px;">
                                                                                      <img src=${productimage} style="width: 100%; border-radius: 10px;display: block;" alt="product"/>
                                                                                   </td>
                                                                                   <td style="padding-left: 15px;">
                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                            <tbody>
                                                                                               <tr>
                                                                                                  <td style="font-size: 16px; font-weight: 600;">${productname}</td>
                                                                                               </tr>
                                                                                               <tr>
                                                                                                  <td style="font-size: 16px; font-weight: 600;color: #3E6227;">${currencysymbol}${inr_gross_amount} <span style="font-size: 14px; text-decoration: line-through; color: #898989;">${currencysymbol}${inr_price}</span></td>
                                                                                               </tr>
                                                                                               <tr>
                                                                                                  <td style="padding-top: 7px;">
                                                                                                        <a href=${productlink} style="padding: 5px 10px;background-color:#3E6227;color: #fff; border-radius: 5px;font-size: 10px; line-height: 18px;display: inline-block;">Shop Now</a>
                                                                                                  </td>
                                                                                               </tr>
                                                                                            </tbody>
                                                                                      </table>
                                                                                   </td>
                                                                                </tr>
                                                                          </tbody>
                                                                       </table>
                                                                    </td>
                                                                 </tr>
                    
                                                                 <tr>
                                                                    <td style="margin-bottom: 30px;display: block;">
                                                                       
                                                                       <p style="margin: 0;">Best Regards,</p>
                                                                       <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <hr style="width: 540px; margin: 0 auto;">
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                              <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                 <tr>
                                                                    <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                       <div class="alignment" style="text-align:left;">
                                                                          <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                             <tr align="center">
                                                                                <td style="display: inline-block;">
                                                                                   <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block; margin: 0 10px;">
                                                                                   <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block;">
                                                                                   <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block; margin: 0 10px;">
                                                                                   <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block;">
                                                                                   <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                   </a>
                                                                                </td>
                                                                             </tr>
                                                                          </table>
                                                                       </div>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                   </td>
                                </tr>
                             </tbody>
                          </table>
                          <!-- End -->
                       </body>
                    </html>`;
               if (checkExist && checkExist.email && checkExist.email != '' && checkExist.email != null && checkExist.email != undefined && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(checkExist.email)) {
                  let mailTransporter = nodemailer.createTransport({
                     service: 'gmail',
                     auth: {
                        user: process.env.EMAIL,
                        pass: process.env.PASSWORD
                     }
                  });
                  let mailDetails = {
                     from: process.env.EMAIL,
                     to: checkExist.email,
                     subject: "Welcome to Magics Hair Care! Transform Your Hair With Nature's Best",
                     html: html
                  };
                  mailTransporter.sendMail(mailDetails, function (error, data) {
                     (async () => {
                        let accessToken = await helper.generateAccessToken({ userId: checkExist._id.toString() });
                        return responseManager.onSuccess('User register successfully...', { accessToken: accessToken }, res);
                     })().catch((error) => {
                        return responseManager.onError(error, res);
                     });
                  });
               } else {
                  let accessToken = await helper.generateAccessToken({ userId: checkExist._id.toString() });
                  return responseManager.onSuccess('User register successfully...', { accessToken: accessToken }, res);
               }
            } else {
               return responseManager.badrequest({ message: 'Invalid email to set pin...!' }, res);
            }
         } else {
            return responseManager.unauthorisedRequest(res);
         }
      } else if (email_or_mobile && email_or_mobile.trim() != '' && email_or_mobile.match(mobileregExp)) {
         let checkExist = await primary.model(constants.MODELS.users, userModel).findOne({ mobile: email_or_mobile, fake: { $ne: true } }).lean();
         if (checkExist && checkExist != null && checkExist.status === true) {
            if (checkExist && checkExist != null && checkExist.email_verified === true) {
               let enpin = await helper.PasswordEncryptor(pin);
               let channelId = checkExist._id.toString() + '_' + checkExist.mobile.toString();
               await primary.model(constants.MODELS.users, userModel).findByIdAndUpdate(checkExist._id, { pin: enpin, channel_id: channelId });
               let productData = await primary.model(constants.MODELS.product, productModel).findOne({ status: true, iscombo: false }).lean();
               let variantData;
               if (productData && productData != null) {
                  variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productData._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
               } else {
                  variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
               }
               let productimage = process.env.AWS_BUCKET_URI + variantData.productId.bannerImage;
               let productname = variantData.productId.en_product_name;
               let inr_price = (checkExist.base_currency === 'USD') ? variantData.usd_price : variantData.inr_price;
               let inr_gross_amount = (checkExist.base_currency === 'USD') ? variantData.usd_gross_amount : variantData.inr_gross_amount;
               let currencysymbol = (checkExist.base_currency && checkExist.base_currency === 'USD') ? '$' : '₹'
               let productlink = "https://magicshaircare.com/shop/productdetail/" + variantData.search_tag;
               const html = `<!DOCTYPE html>
                    <html lang="en">
                       <head>
                          <title>Welcome To Magics Hair Care</title>
                          <meta content="text/html; charset=utf-8" http-equiv="Content-Type" />
                          <meta content="width=device-width, initial-scale=1.0" name="viewport" />
                          <link rel="preconnect" href="https://fonts.googleapis.com">
                          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                          <link href="https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,300;1,400;1,500;1,600;1,700;1,800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                          <link rel="preconnect" href="https://fonts.googleapis.com">
                          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                          <link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;0,1000;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900;1,1000&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">
                          <style>
                             * {
                             box-sizing: border-box;
                             }
                             body {
                             margin: 0;
                             padding: 0;
                             font-family: 'Poppins', sans-serif;
                             }
                             h1{
                             font-style: normal;
                             font-weight: 500;
                             font-size: 38px;
                             line-height: 52px;
                             color: #FFFFFF;
                             }
                             h2{
                             font-weight: 700;
                             font-size: 18.5px;
                             line-height: 28px;
                             letter-spacing: 0.02em;
                             color: #151536;
                             margin: 0;
                             }
                             h3{
                             font-weight: 500;
                             font-size: 17px;
                             line-height: 26px;
                             text-align: justify;
                             letter-spacing: -0.01em;
                             color: #000000;
                             }
                             ul {
                             padding: 0;
                             list-style: none;
                             margin: 0;
                             }
                             ul li{
                             font-weight: 500;
                             font-size: 18px;
                             line-height: 27px;
                             text-align: justify;
                             letter-spacing: 0.02em;
                             color: #151536;
                             display: flex;
                             align-items: center;
                             }
                             span.dots {
                             width: 10px;
                             height: 10px;
                             background-color: #3E6227;
                             display: block;
                             border-radius: 50%;
                             margin-right: 10px;
                             }
                             a{
                             color: #3271DB;
                             text-decoration: none;
                             }
                             p{
                             font-weight: 500;
                             font-size: 18px;
                             line-height: 29px;
                             text-align: justify;
                             letter-spacing: 0.03em;
                             color: #151536;
                             }
                             .p{
                             font-weight: 300;
                             font-size: 16px;
                             line-height: 24px;
                             text-align: justify;
                             letter-spacing: 0.02em;
                             color: #151536
                             }
                             .p-3{
                             font-weight: 500;
                             font-size: 16px;
                             line-height: 24px;
                             text-align: justify;
                             color: #898989;
                             }
                             .more{
                             font-weight: 600;
                             font-size: 18px;
                             line-height: 25px;
                             text-decoration-line: underline;
                             color: #0A0A0B;
                             text-align: center;
                             display: block;
                             font-family: 'Nunito', sans-serif;
                             }
                          </style>
                       </head>
                       <body style="background-color: transparent; margin: 0; padding: 0; -webkit-text-size-adjust: none; text-size-adjust: none;">
                          <table border="0" cellpadding="0" cellspacing="0" class="nl-container" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: transparent; padding: 0 10px;" width="100%">
                             <tbody>
                                <tr>
                                   <td>
                                      <table border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody style="background-color: #3E6227; padding: 32px 0px 32px 0; display: block;">
                                                        <tr>
                                                           <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: left; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                              <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                                 <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                              </a>
                                                              <h1 style="margin-bottom: 12px; margin-top: 20px;">Welcome to Magics Hair Care! 🌿 Transform Your Hair with Nature's Best</h1>
                                                              <a style="padding: 8px 20px; border-radius: 50px; background-color: #FFFFFF; font-size: 18px; color: #3E6227;display: inline-block;" href="https://magicshaircare.com/">visit now</a>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              width="100%">
                                                              <p style="color: #000;">Hey,  ${(checkExist.fullname &&
                     checkExist.fullname != '') ? checkExist.fullname : ''}</p>
                                                              <p>Thank you for joining the Magics Hair Care family! We're thrilled to be part of your hair care journey.</p>
                                                              <p>Our Ayurvedic shampoo mix powder is crafted with the finest ingredients from nature to give your hair the care it deserves. Whether you're new to Ayurveda or a seasoned enthusiast, we’re here to help you achieve healthy, vibrant hair.</p>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-3" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                              width="33.333333333333336%">
                                                              <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                 <tr>
                                                                    <td>
                                                                       <h2>✨ What to Expect from Us:</h2>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                              <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                 role="presentation"
                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                 <tr>
                                                                    <td class="pad"
                                                                       >
                                                                       <ul>
                                                                          <li>
                                                                             <span class="dots"></span>
                                                                             <span>Exclusive offers on our products</span>
                                                                          </li>
                                                                          <li>
                                                                             <span class="dots"></span>
                                                                             <span>Tips on natural hair care</span>
                                                                          </li>
                                                                          <li>
                                                                             <span class="dots"></span>
                                                                             <span>Special promotions tailored just for you</span>
                                                                          </li>
                                                                       </ul>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-5" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto;"
                                         width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-size: auto; border-radius: 0; color: #000000; width: 540px; margin-top: 30px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;"
                                                              width="50%">
                    
                                                              <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                                 role="presentation"
                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                 <tr>
                                                                    <td style="padding-right: 20px;">
                                                                       <p>Be sure to explore our product range, including our <b>combo packs</b>, designed for individuals, couples, and families. We believe great hair should be easy to achieve.</p>
                                                                    </td>
                                                                    <td>
                                                                       <a href="https://magicshaircare.com/" class="inline-block">
                                                                          <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/products/Image/IMG/IMG-9515094413339076.jpeg" width="200px" alt="comos">
                                                                       </a>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;"
                                                     width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-1"
                                                              width="100%">
                                                              <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2"
                                                                 role="presentation"
                                                                 style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                 <tr>
                                                                    <td style="margin-top: 39px;display: block;">
                                                                       <p style="margin: 0; margin-bottom: 15px;">Stay tuned, and welcome aboard! 💚</p>
                                                                    </td>
                                                                 </tr>
                    
                                                                 <tr>
                                                                    <td>
                                                                       <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word; background-color: #F2F2F2;padding: 10px;border-radius: 10px;" width="100%">
                                                                          <tbody>
                                                                                <tr>
                                                                                   <td style="width: 30%; padding: 10px; background-color: #fff;border-radius: 10px;">
                                                                                      <img src=${productimage} style="width: 100%; border-radius: 10px;display: block;" alt="product"/>
                                                                                   </td>
                                                                                   <td style="padding-left: 15px;">
                                                                                      <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                                                                                            <tbody>
                                                                                               <tr>
                                                                                                  <td style="font-size: 16px; font-weight: 600;">${productname}</td>
                                                                                               </tr>
                                                                                               <tr>
                                                                                                  <td style="font-size: 16px; font-weight: 600;color: #3E6227;">${currencysymbol}${inr_gross_amount} <span style="font-size: 14px; text-decoration: line-through; color: #898989;">${currencysymbol}${inr_price}</span></td>
                                                                                               </tr>
                                                                                               <tr>
                                                                                                  <td style="padding-top: 7px;">
                                                                                                        <a href=${productlink} style="padding: 5px 10px;background-color:#3E6227;color: #fff; border-radius: 5px;font-size: 10px; line-height: 18px;display: inline-block;">Shop Now</a>
                                                                                                  </td>
                                                                                               </tr>
                                                                                            </tbody>
                                                                                      </table>
                                                                                   </td>
                                                                                </tr>
                                                                          </tbody>
                                                                       </table>
                                                                    </td>
                                                                 </tr>
                    
                                                                 <tr>
                                                                    <td style="margin-bottom: 30px;display: block;">
                                                                       
                                                                       <p style="margin: 0;">Best Regards,</p>
                                                                       <p style="margin: 0;">The Magics Hair Care Team</p>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                      <hr style="width: 540px; margin: 0 auto;">
                                      <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation"
                                         style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
                                         <tbody>
                                            <tr>
                                               <td>
                                                  <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack"
                                                     role="presentation"
                                                     style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
                                                     <tbody>
                                                        <tr>
                                                           <td class="column column-3" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="33.333333333333336%">
                                                              <table border="0" cellpadding="0" cellspacing="0" class="social_block block-5" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
                                                                 <tr>
                                                                    <td class="pad" style="padding-bottom:50px;padding-left:130px;padding-right:130px;padding-top:30px;text-align:left;">
                                                                       <div class="alignment" style="text-align:left;">
                                                                          <table border="0" cellpadding="0" cellspacing="0" class="social-table" role="presentation" width="100%">
                                                                             <tr align="center">
                                                                                <td style="display: inline-block;">
                                                                                   <a href="https://www.facebook.com/people/Magics-hair-care/61561881912760/?sk=photos_by" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 8px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block; margin: 0 10px;">
                                                                                   <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block;">
                                                                                   <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block; margin: 0 10px;">
                                                                                   <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube"/>
                                                                                   </a>
                                                                                </td>
                                                                                <td style="display: inline-block;">
                                                                                   <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest"/>
                                                                                   </a>
                                                                                </td>
                                                                             </tr>
                                                                          </table>
                                                                       </div>
                                                                    </td>
                                                                 </tr>
                                                              </table>
                                                           </td>
                                                        </tr>
                                                     </tbody>
                                                  </table>
                                               </td>
                                            </tr>
                                         </tbody>
                                      </table>
                                   </td>
                                </tr>
                             </tbody>
                          </table>
                          <!-- End -->
                       </body>
                    </html>`;
               if (checkExist && checkExist.email && checkExist.email != '' && checkExist.email != null && checkExist.email != undefined && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(checkExist.email)) {
                  let mailTransporter = nodemailer.createTransport({
                     service: 'gmail',
                     auth: {
                        user: process.env.EMAIL,
                        pass: process.env.PASSWORD
                     }
                  });
                  let mailDetails = {
                     from: process.env.EMAIL,
                     to: checkExist.email,
                     subject: "Welcome to Magics Hair Care! Transform Your Hair With Nature's Best",
                     html: html
                  };
                  mailTransporter.sendMail(mailDetails, function (error, data) {
                     (async () => {
                        let accessToken = await helper.generateAccessToken({ userId: checkExist._id.toString() });
                        return responseManager.onSuccess('User register successfully...', { accessToken: accessToken }, res);
                     })().catch((error) => {
                        return responseManager.onError(error, res);
                     });
                  });
               } else {
                  let accessToken = await helper.generateAccessToken({ userId: checkExist._id.toString() });
                  return responseManager.onSuccess('User register successfully...', { accessToken: accessToken }, res);
               }
            } else {
               return responseManager.badrequest({ message: 'Invalid email or mobile to set pin...!' }, res);
            }
         } else {
            return responseManager.unauthorisedRequest(res);
         }
      } else {
         return responseManager.badrequest({ message: 'Invalid email or mobile to set pin...!' }, res);
      }
   } else {
      return responseManager.badrequest({ message: 'Invalid pin...!' }, res);
   }
};
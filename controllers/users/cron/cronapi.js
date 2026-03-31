const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const helper = require('../../../utilities/helper');
const userModel = require('../../../models/users.model');
const blogsModel = require('../../../models/blogs.model');
const cartModel = require('../../../models/carts.model');
const variantModel = require('../../../models/variants.model');
const productModel = require('../../../models/products.model');
const nodemailer = require('nodemailer');
const async = require('async');
exports.sendtipsandoffermail = async (req, res) => {
   res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
   res.setHeader('Access-Control-Allow-Origin', '*');
   var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
   let primary = mongoConnection.useDb(constants.DEFAULT_DB);
   var dt = Date.now() + 19800000;
   var d = new Date(dt);
   var dayName = days[d.getDay()];
   let allusers = await primary.model(constants.MODELS.users, userModel).find({ status: true, fake: { $ne: true } }).lean();
   let productData = await primary.model(constants.MODELS.product, productModel).findOne({ status: true, iscombo: false }).lean();
   let variantData;
   if (productData && productData != null) {
      variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ productId: new mongoose.Types.ObjectId(productData._id), status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
   } else {
      variantData = await primary.model(constants.MODELS.variant, variantModel).findOne({ status: true }).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel) }).lean();
   }
   let productimage = process.env.AWS_BUCKET_URI + variantData.productId.bannerImage;
   let productname = variantData.productId.en_product_name;
   let productlink = "https://magicshaircare.com/shop/productdetail/" + variantData.search_tag;
   if (dayName && (dayName === 'Monday' || dayName === 'Wednesday' || dayName === 'Friday' || dayName === 'Sunday')) {
      let allblogs = await primary.model(constants.MODELS.blogs, blogsModel).find({status : true}).lean();
      let blognumber;
      if (dayName === 'Monday') {
         let numseries = [1, 2, 3, 4, 5, 6, 7, 29];
         blognumber = await helper.getTwoUniqueNumbers(numseries);
      } else if (dayName === 'Wednesday') {
         let numseries = [8, 9, 10, 11, 12, 13, 14, 0];
         blognumber = await helper.getTwoUniqueNumbers(numseries);
      } else if (dayName === 'Friday') {
         let numseries = [15, 16, 17, 18, 19, 20, 21];
         blognumber = await helper.getTwoUniqueNumbers(numseries);
      } else {
         let numseries = [22, 23, 24, 25, 26, 27, 28];
         blognumber = await helper.getTwoUniqueNumbers(numseries);
      }
      let firstnum = blognumber[0];
      let secnum = blognumber[1];
      let firstblog_title = allblogs[firstnum].en_title;
      let firstblog_image = process.env.AWS_BUCKET_URI + allblogs[firstnum].media;
      let firstblog_brif = allblogs[firstnum].en_brief;
      let firstblog_link = "https://magicshaircare.com/stories/storydetail/" + allblogs[firstnum].search_tag;
      let secblog_title = allblogs[secnum].en_title;
      let secblog_image = process.env.AWS_BUCKET_URI + allblogs[secnum].media;
      let secblog_brif = allblogs[secnum].en_brief;
      let secblog_link = "https://magicshaircare.com/stories/storydetail/" + allblogs[secnum].search_tag;
      async.forEachSeries(allusers, (user, next_user) => {
         (async () => {
            if (user && user.email && user.email.trim() != '' && user.email != null && user.email != undefined && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(user.email)) {
               let inr_price = (user.base_currency && user.base_currency === 'USD') ? variantData.usd_price : variantData.inr_price;
               let inr_gross_amount = (user.base_currency && user.base_currency === 'USD') ? variantData.usd_gross_amount : variantData.inr_gross_amount;
               let currencysymbol = (user.base_currency && user.base_currency === 'USD') ? '$' : '₹';
               let offershtml = `
               <!DOCTYPE html>
         <html lang="en">
            <head>
               <title>Limited Time Offer</title>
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
                  font-size: 32px;
                  line-height: 46px;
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
                                          style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; background-color: #ffffff; width: 540px;"
                                          width="650">
                                          <tbody style="background-color: #C9DEBA; padding: 20px 0px 40px 0; display: block; background-image:url(https://magicshaircare.s3.ap-south-1.amazonaws.com/email/tree_bg.webp); background-size:cover; background-position:center top;">
                                             <tr>
                                                <td class="column column-1" style="padding: 0 18px; font-weight: 500; text-align: center; vertical-align: top; border-right: 0px; border-bottom: 0px; border-left: 0px;" width="100%">
                                                   <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                                      <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                                   </a>
                                                   <h1 style="margin-bottom: 12px; margin-top: 10px; color: #3E6227; font-weight: 700;">🌟 20% OFF Your Favorite Magics Hair Care Combo Packs—Limited Time Only!</h1>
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
                                                   <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey,</p>
                                                   <p style="margin-top: 0;">For a limited time only, we're offering 20% off on our best-selling combo packs! Whether you’re shopping for yourself or the whole family, our Ayurvedic shampoo mix powder is designed to provide luxurious hair care for everyone.</p>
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
                                                         <td class="column column-1"
                                                   style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: left; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;">
                                                   <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;">
                                                      <tr>
                                                         <td>
                                                            <h2>💥 Here’s the Deal:</h2>
                                                         </td>
                                                      </tr>
                                                   </table>
                                                   <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-3"
                                                      role="presentation"
                                                      style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;">
                                                      <tr>
                                                         <td class="pad">
                                                            <ul style="margin-top: 15px;">
                                                               <li style="padding-bottom: 7px;">
                                                                  <span class="dots"></span>
                                                                  <span>4-Pack (Perfect for Couples)</span>
                                                               </li>
                                                               <li style="padding-bottom: 7px;">
                                                                  <span class="dots"></span>
                                                                  <span>8-Pack (For Small Families)</span>
                                                               </li>
                                                               <li style="padding-bottom: 7px;">
                                                                  <span class="dots"></span>
                                                                  <span>16-Pack (For Big Families)</span>
                                                               </li>
                                                               <li style="margin-top: 10px;">
                                                                  <a href=${productlink} style="padding: 6px 15px; border-radius: 7px; background-color: #3E6227; font-size: 14px; color: #fff;display:inline-block;">Shop Now</a>
                                                               </li>
                                                            </ul>
                                                         </td>
                                                      </tr>
                                                   </table>
                                                </td>
                                                         <td>
                                                            <a href="https://magicshaircare.com/shop" style="display: inline-block;border: 2px dashed #3E6227; padding: 5px; border-radius: 10px;">
                                                               <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/como.jpg" style="display: block; border-radius: 10px;" width="200px" alt="comos"/>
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
                                                         <p style="margin: 0; margin-bottom: 15px; font-size: 25px; color: red; font-weight: 700;">Enjoy 20% OFF! 💚</p>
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
         </html>
               `;
               let bloghtml = `
   <!DOCTYPE html>
<html lang="en">
  <head>
    <title>Tips & Tricks</title>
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

      h1 {
        font-style: normal;
        font-weight: 500;
        font-size: 32px;
        line-height: 46px;
        color: #FFFFFF;
      }

      h2 {
        font-weight: 700;
        font-size: 18.5px;
        line-height: 28px;
        letter-spacing: 0.02em;
        color: #151536;
        margin: 0;
      }

      h3 {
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

      ul li {
        font-weight: 500;
        font-size: 18px;
        line-height: 27px;
        letter-spacing: 0.02em;
        color: #151536;
      }

      span.dots {
        width: 10px;
        height: 10px;
        background-color: #3E6227;
        display: block;
        border-radius: 50%;
        margin-right: 10px;
      }

      a {
        color: #3271DB;
        text-decoration: none;
      }

      p {
        font-weight: 500;
        font-size: 18px;
        line-height: 29px;
        text-align: justify;
        letter-spacing: 0.03em;
        color: #151536;
      }

      .p {
        font-weight: 300;
        font-size: 16px;
        line-height: 24px;
        text-align: justify;
        letter-spacing: 0.02em;
        color: #151536
      }

      .p-3 {
        font-weight: 500;
        font-size: 16px;
        line-height: 24px;
        text-align: justify;
        color: #898989;
      }

      .more {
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
                    <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;" width="650">
                      <tbody style="background-color: #3E6227;">
                        <tr>
                          <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                            <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                              <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook" />
                            </a>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
            <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
              <tbody>
                <tr>
                  <td>
                    <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;" width="650">
                      <tbody>
                        <tr>
                          <td style="text-align: center;" width="100%">
                            <h1 style="margin-bottom: 12px;color: #3E6227; font-weight: 700;">🌿 Don’t Miss Out: Explore Our Latest Hair Care Blogs!</h1>
                            <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey,</p>
                            <p style="margin-top: 0;">Explore expert advice and natural solutions for all your hair care needs. Check out our latest blogs and take a step towards healthier, happier hair!</p>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
            <table border="0" align="center" cellpadding="0" cellspacing="0" class="res-row">
              <tbody>
                <tr>
                  <td align="center">
                    <table width="540" border="0" cellpadding="0" cellspacing="0" align="center" class="res-row" style="width:540px;max-width:540px;">
                      <tbody>
                        <tr>
                          <td align="center" valign="middle" class="container-padding">
                            <!-- Festival Offer Headline -->
                            <table border="0" width="100%" cellpadding="0" cellspacing="0" align="center" style="width:100%; max-width:100%;">
                              <tbody>
                                <tr>
                                  <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;"> &nbsp; </td>
                                </tr>
                                <tr>
                                  <td align="center">
                                    <!-- Festival Offer Left Table -->
                                    <table border="0" class="res-row" cellpadding="0" cellspacing="0" align="left" style="width: 100%; border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                      <tbody>
                                        <tr>
                                          <td align="left">
                                            <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                              <tbody>
                                                <tr>
                                                    <td align="left" height="200" class="img-responsive">
                                                      <img src=${firstblog_image} alt="shampoo_mix" style="width:100%; height:100%;object-fit: cover; border-radius: 10px;">
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td height="10" style="line-height:10px; mso-line-height-rule:exactly; font-size:0;"> &nbsp; </td>
                                                </tr>
                                                <tr>
                                                  <!-- ID:TXT FESTIVAL HEADING-1 -->
                                                  <td align="left">
                                                    <span style="font-size: 16px; line-height: 22px; font-weight: 700;">${firstblog_title}</span>
                                                  </td>
                                                </tr>
                                                <tr>
                                                  <td align="left" style="mso-line-height-rule: exactly; line-height:18px; font-size:12px;">
                                                    <span style="overflow: hidden;display: -webkit-box;-webkit-box-orient: vertical;-webkit-line-clamp: 5;color:#0f172ab3;"> ${firstblog_brif}</span>
                                                    <a href=${firstblog_link} style="display: inline-block;line-height:18px; font-size:12px; color:#3E6227 !important; font-weight: 700;">Read More</a>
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
                                  <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;"> &nbsp; </td>
                                </tr>
                              </tbody>
                            </table>
                            <!-- Festival Offer Headline -->
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
            <table border="0" align="center" cellpadding="0" cellspacing="0" class="res-row">
              <tbody>
                <tr>
                  <td align="center">
                    <table width="540" border="0" cellpadding="0" cellspacing="0" align="center" class="res-row" style="width:540px;max-width:540px;">
                      <tbody>
                        <tr>
                          <td align="center" valign="middle" class="container-padding">
                            <!-- Festival Offer Headline -->
                            <table border="0" width="100%" cellpadding="0" cellspacing="0" align="center" style="width:100%; max-width:100%;">
                            <tbody>
                                <tr>
                                  <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;"> &nbsp; </td>
                                </tr>
                                <tr>
                                  <td align="center">
                                    <!-- Festival Offer Right Table -->
                                    <table border="0" width="200" class="res-row" cellpadding="0" cellspacing="0" align="left" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                      <tbody>
                                        <tr>
                                          <td align="left">
                                            <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                              <tbody>
                                                <tr>
                                                  <td align="left">
                                                    <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; width:auto !important;">
                                                      <tbody>
                                                        <tr>
                                                          <td align="left" width="200" height="200" style="display: block;" class="img-responsive">
                                                            <img src=${secblog_image} alt="hold_shampoo" style="width:100%; height:100%;object-fit: cover;border-radius: 10px;">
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
                                    <!-- DUMMY TABLE -->
                                    <table align="left" border="0" class="res-row" cellpadding="0" cellspacing="0" width="1" style=" border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; mso-hide:all;">
                                      <tbody>
                                        <tr>
                                          <td height="30" style="line-height:30px; mso-line-height-rule:exactly; font-size:0;"> &nbsp; </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                    <!-- -->
                                    <!-- Festival Offer Left Table -->
                                    <table border="0" width="310" class="res-row" cellpadding="0" cellspacing="0" align="right" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                      <tbody>
                                        <tr>
                                          <td align="left">
                                            <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                              <tbody>
                                                <tr>
                                                  <td height="20" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:20px; font-size:0;"> &nbsp; </td>
                                                </tr>
                                                <tr>
                                                  <!-- ID:TXT FESTIVAL HEADING-1 -->
                                                  <td align="left">
                                                    <span style="font-size: 16px; line-height: 22px; font-weight: 700;color:#000;">${secblog_title}</span>
                                                  </td>
                                                </tr>
                                                <tr>
                                                  <td align="left" style="mso-line-height-rule: exactly; line-height:18px; font-size:12px;">
                                                    <span style="overflow: hidden;display: -webkit-box;-webkit-box-orient: vertical;-webkit-line-clamp: 5;color:#0f172ab3;"> ${secblog_brif} </span>
                                                    <a href=${secblog_link} style="display: inline-block;line-height:18px; font-size:12px; color:#3E6227 !important; font-weight: 700;">Read More</a>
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
                                    <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;"> &nbsp; </td>
                                </tr>
                            </tbody>
                    <!-- Festival Offer Headline -->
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
    <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-6" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt;" width="100%">
      <tbody>
        <tr>
          <td>
            <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; border-radius: 0; color: #000000; width: 540px;" width="650">
              <tbody>
                <tr>
                  <td class="column column-1" width="100%">
                    <table border="0" cellpadding="0" cellspacing="0" class="paragraph_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word;" width="100%">
                      <tr>
                        <td style="margin-top: 10px; margin-bottom: 20px;display: block;">
                          <p style="margin: 0; margin-bottom: 8px; font-size: 16px;line-height: 24px; text-align: center;">Follow our blogs for more natural solutions — because your hair deserves nothing but the best! 🌿</p>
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
                                                        <td style="font-size: 16px; font-weight: 600;color:#000;">${productname}</td>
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
                        <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                          <p style="margin: 0; text-align: left;">Best Regards,</p>
                          <p style="margin: 0; text-align: left;">The Magics Hair Care Team</p>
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
    <table align="center" border="0" cellpadding="0" cellspacing="0" class="row row-11" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #ffffff;" width="100%">
      <tbody>
        <tr>
          <td>
            <table align="center" border="0" cellpadding="0" cellspacing="0" class="row-content stack" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; color: #000000; width: 540px;" width="650">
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
                                    <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/fb.png" width="18" height="18" alt="facebook" />
                                  </a>
                                </td>
                                <td style="display: inline-block; margin: 0 10px;">
                                  <a href="https://www.instagram.com/magicscare_official/?hl=en" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                    <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/insta.png" width="18" height="18" alt="insta" />
                                  </a>
                                </td>
                                <td style="display: inline-block;">
                                  <a href="https://x.com/i/flow/login?redirect_after_login=%2Fmagicshair12" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                    <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/twitter.png" width="18" height="18" alt="twitter" />
                                  </a>
                                </td>
                                <td style="display: inline-block; margin: 0 10px;">
                                  <a href="https://www.youtube.com/channel/UCOtgwj0uIxmJ7KIMvBZDYRQ" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                    <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/youtube.png" width="18" height="18" alt="youtube" />
                                  </a>
                                </td>
                                <td style="display: inline-block;">
                                  <a href="https://in.pinterest.com/navyaglobal6/" style="width: 36px; height: 36px; border-radius: 50px; background-color: rgba(0,0,0,0.1); display: inline-block; padding: 9px;" target="_blank">
                                    <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/pinterest.png" width="18" height="18" alt="printrest" />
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
    <!-- End -->
  </body>
</html>
               `;
               let mailTransporter = nodemailer.createTransport({
                  service: 'gmail',
                  auth: {
                     user: process.env.EMAIL,
                     pass: process.env.PASSWORD
                  }
               });
               let mailDetails = {
                  from: process.env.EMAIL,
                  to: user.email,
                  subject: '20% OFF Your Favorite Magics Hair Care Combo Packs—Limited Time Only!',
                  html: offershtml
               };
               let blogmailDetails = {
                  from: process.env.EMAIL,
                  to: user.email,
                  subject: 'Don’t Miss Out: Explore Our Latest Hair Care Blogs!',
                  html: bloghtml
               };
               await mailTransporter.sendMail(mailDetails);
               await mailTransporter.sendMail(blogmailDetails);
            }
            next_user();
         })().catch((error) => {
            return responseManager.onError(error, res);
         });
      }, () => {
         return responseManager.onSuccess('Mail sent successfully...', 1, res);
      });
   } else {
      async.forEachSeries(allusers, (user, next_user) => {
         if (user && user.email && user.email.trim() != '' && user.email != null && user.email != undefined && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(user.email)) {
            let inr_price = (user.base_currency && user.base_currency === 'USD') ? variantData.usd_price : variantData.inr_price;
            let inr_gross_amount = (user.base_currency && user.base_currency === 'USD') ? variantData.usd_gross_amount : variantData.inr_gross_amount;
            let currencysymbol = (user.base_currency && user.base_currency === 'USD') ? '$' : '₹';
            let tipstricshtml = `
                <!DOCTYPE html>
<html lang="en">
   <head>
      <title>Tips & Tricks</title>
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
         font-size: 32px;
         line-height: 46px;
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
         letter-spacing: 0.02em;
         color: #151536;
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
                                 <tbody style="background-color: #3E6227;">
                                    <tr>
                                       <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                                          <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                             <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                          </a>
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
                                       <td style="text-align: center;" width="100%">
                                          <h1 style="margin-bottom: 12px;color: #3E6227; font-weight: 700;">🌿 Hair Care Tips: How to Use Magics Hair Care for Best Results!</h1>
                                          <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey,</p>
                                          <p style="margin-top: 0;">Ready to unlock the full potential of your Ayurvedic hair care routine? Here are some top tips for using Magics Hair Care to get the best results:</p>
                                       </td>
                                    </tr>
                                 </tbody>
                              </table>
                           </td>
                        </tr>
                     </tbody>
                  </table>
                  <table border="0" align="center" cellpadding="0" cellspacing="0" class="res-row">
                     <tbody>
                         <tr>
                             <td align="center">
                                 <table width="540" border="0" cellpadding="0" cellspacing="0" align="center" class="res-row" style="width:540px;max-width:540px;">
                                     <tbody>
                                         <tr>
                                             <td align="center" valign="middle" class="container-padding">
                                                 <!-- Festival Offer Headline -->
                                                 <table border="0" width="100%" cellpadding="0" cellspacing="0" align="center" style="width:100%; max-width:100%;">
                                                     <tbody>
                                                         <tr>
                                                             <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;">
                                                                 &nbsp;
                                                             </td>
                                                         </tr>
                                                         <tr>
                                                             <td align="center">
                                                                 <!-- Festival Offer Right Table -->
                                                                 <table border="0" width="200" class="res-row" cellpadding="0" cellspacing="0" align="right" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td align="left">
                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                                     <tbody>
                                                                                         <tr>
                                                                                             <td align="left">
                                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; width:auto !important;">
                                                                                                     <tbody>
                                                                                                         <tr>
                                                                                                             <td align="left" width="200" class="img-responsive">
                                                                                                                 <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/wash2.jpg" alt="shampoo_mix" width="280" height="320" style="width:100%; height:auto;border-radius: 10px;">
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
                                                                 <!-- DUMMY TABLE -->
                                                                 <table align="left" border="0" class="res-row" cellpadding="0" cellspacing="0" width="1" style=" border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; mso-hide:all;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td height="30" style="line-height:30px; mso-line-height-rule:exactly; font-size:0;">
                                                                                 &nbsp;
                                                                             </td>
                                                                         </tr>
                                                                     </tbody>
                                                                 </table>
                                                                 <!-- -->
                                                                 <!-- Festival Offer Left Table -->
                                                                 <table border="0" width="310" class="res-row" cellpadding="0" cellspacing="0" align="left" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td align="left">
                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                                     <tbody>
                                                                                         <tr>
                                                                                             <td height="30" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:30px; font-size:0;">
                                                                                                 &nbsp;
                                                                                             </td>
                                                                                         </tr>
                                                                                         <tr>
                                                                                             <!-- ID:TXT FESTIVAL HEADING-1 -->
                                                                                             <td align="left">
                                                                                                 <span style="font-size: 20px; font-weight: 500;">✨ Tip #1: Mix the powder with lukewarm shampoo for the perfect consistency.</span>
                                                                                             </td>
                                                                                         </tr>
                                                                                         <tr>
                                                                                          <td height="30" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:30px; font-size:0;">
                                                                                              &nbsp;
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
                                                             <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;">
                                                                 &nbsp;
                                                             </td>
                                                         </tr>
                                                     </tbody>
                                                 </table>
                                                 <!-- Festival Offer Headline -->
                                             </td>
                                         </tr>
                                     </tbody>
                                 </table>
                             </td>
                         </tr>
                     </tbody>
                  </table>
                  <table border="0" align="center" cellpadding="0" cellspacing="0" class="res-row">
                     <tbody>
                         <tr>
                             <td align="center">
                                 <table width="540" border="0" cellpadding="0" cellspacing="0" align="center" class="res-row" style="width:540px;max-width:540px;">
                                     <tbody>
                                         <tr>
                                             <td align="center" valign="middle" class="container-padding">
                                                 <!-- Festival Offer Headline -->
                                                 <table border="0" width="100%" cellpadding="0" cellspacing="0" align="center" style="width:100%; max-width:100%;">
                                                     <tbody>
                                                         <tr>
                                                             <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;">
                                                                 &nbsp;
                                                             </td>
                                                         </tr>
                                                         <tr>
                                                             <td align="center">
                                                                 <!-- Festival Offer Right Table -->
                                                                 <table border="0" width="200" class="res-row" cellpadding="0" cellspacing="0" align="left" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td align="left">
                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                                     <tbody>
                                                                                         <tr>
                                                                                             <td align="left">
                                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; width:auto !important;">
                                                                                                     <tbody>
                                                                                                         <tr>
                                                                                                             <td align="left" width="200" class="img-responsive">
                                                                                                                 <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/wash.jpg" alt="hold_shampoo" width="280" height="320" style="width:100%; height:auto;border-radius: 10px;">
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
                                                                 <!-- DUMMY TABLE -->
                                                                 <table align="left" border="0" class="res-row" cellpadding="0" cellspacing="0" width="1" style=" border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; mso-hide:all;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td height="30" style="line-height:30px; mso-line-height-rule:exactly; font-size:0;">
                                                                                 &nbsp;
                                                                             </td>
                                                                         </tr>
                                                                     </tbody>
                                                                 </table>
                                                                 <!-- -->
                                                                 <!-- Festival Offer Left Table -->
                                                                 <table border="0" width="310" class="res-row" cellpadding="0" cellspacing="0" align="right" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td align="left">
                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                                     <tbody>
                                                                                         <tr>
                                                                                             <td height="30" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:30px; font-size:0;">
                                                                                                 &nbsp;
                                                                                             </td>
                                                                                         </tr>
                                                                                         <tr>
                                                                                             <!-- ID:TXT FESTIVAL HEADING-1 -->
                                                                                             <td align="left">
                                                                                                 <span style="font-size: 20px; font-weight: 500;">✨ Tip #2: Massage gently into your scalp for 2-3 minutes to stimulate circulation.</span>
                                                                                             </td>
                                                                                         </tr>
                                                                                         <tr>
                                                                                          <td height="30" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:30px; font-size:0;">
                                                                                              &nbsp;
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
                                                             <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;">
                                                                 &nbsp;
                                                             </td>
                                                         </tr>
                                                     </tbody>
                                                 </table>
                                                 <!-- Festival Offer Headline -->
                                             </td>
                                         </tr>
                                     </tbody>
                                 </table>
                             </td>
                         </tr>
                     </tbody>
                  </table>
                  <table border="0" align="center" cellpadding="0" cellspacing="0" class="res-row">
                     <tbody>
                         <tr>
                             <td align="center">
                                 <table width="540" border="0" cellpadding="0" cellspacing="0" align="center" class="res-row" style="width:540px;max-width:540px;">
                                     <tbody>
                                         <tr>
                                             <td align="center" valign="middle" class="container-padding">
                                                 <!-- Festival Offer Headline -->
                                                 <table border="0" width="100%" cellpadding="0" cellspacing="0" align="center" style="width:100%; max-width:100%;">
                                                     <tbody>
                                                         <tr>
                                                             <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;">
                                                                 &nbsp;
                                                             </td>
                                                         </tr>
                                                         <tr>
                                                             <td align="center">
                                                                 <!-- Festival Offer Right Table -->
                                                                 <table border="0" width="200" class="res-row" cellpadding="0" cellspacing="0" align="right" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td align="left">
                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                                     <tbody>
                                                                                         <tr>
                                                                                             <td align="left">
                                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; width:auto !important;">
                                                                                                     <tbody>
                                                                                                         <tr>
                                                                                                             <td align="left" width="200" class="img-responsive">
                                                                                                                 <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/wash1.jpg" alt="shampoo_wash" width="280" height="320" style="width:100%; height:auto; border-radius: 10px;">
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
                                                                 <!-- DUMMY TABLE -->
                                                                 <table align="left" border="0" class="res-row" cellpadding="0" cellspacing="0" width="1" style=" border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; mso-hide:all;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td height="30" style="line-height:30px; mso-line-height-rule:exactly; font-size:0;">
                                                                                 &nbsp;
                                                                             </td>
                                                                         </tr>
                                                                     </tbody>
                                                                 </table>
                                                                 <!-- -->
                                                                 <!-- Festival Offer Left Table -->
                                                                 <table border="0" width="310" class="res-row" cellpadding="0" cellspacing="0" align="left" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                     <tbody>
                                                                         <tr>
                                                                             <td align="left">
                                                                                 <table align="left" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt;">
                                                                                     <tbody>
                                                                                         <tr>
                                                                                             <td height="30" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:30px; font-size:0;">
                                                                                                 &nbsp;
                                                                                             </td>
                                                                                         </tr>
                                                                                         <tr>
                                                                                             <!-- ID:TXT FESTIVAL HEADING-1 -->
                                                                                             <td align="left">
                                                                                                 <span style="font-size: 20px; font-weight: 500;">✨ Tip #3: Let it sit for 10-15 minutes to let the natural ingredients work their magic!</span>
                                                                                             </td>
                                                                                         </tr>
                                                                                         <tr>
                                                                                          <td height="30" class="hide-mobile" style="mso-line-height-rule: exactly; line-height:30px; font-size:0;">
                                                                                              &nbsp;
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
                                                             <td height="25" style="line-height:25px; mso-line-height-rule:exactly; font-size:0;">
                                                                 &nbsp;
                                                             </td>
                                                         </tr>
                                                     </tbody>
                                                 </table>
                                                 <!-- Festival Offer Headline -->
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
                                                <td style="margin-top: 10px; margin-bottom: 20px;display: block;">
                                                   <p style="margin: 0; margin-bottom: 8px; font-size: 16px;line-height: 24px; text-align: center;">Stay tuned for more tips coming your way. Healthy hair is just a routine away! 🌿</p>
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
                                                <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                   <p style="margin: 0; text-align: left;">Best Regards,</p>
                                                   <p style="margin: 0; text-align: left;">The Magics Hair Care Team</p>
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
</html>
                `;
            let mailTransporter = nodemailer.createTransport({
               service: 'gmail',
               auth: {
                  user: process.env.EMAIL,
                  pass: process.env.PASSWORD
               }
            });
            let mailDetails = {
               from: process.env.EMAIL,
               to: user.email,
               subject: 'Hair Care Tips: How to Use Magics Hair Care for Best Results!',
               html: tipstricshtml
            };
            mailTransporter.sendMail(mailDetails);
         }
         next_user();
      }, () => {
         return responseManager.onSuccess('Mail sent successfully...', 1, res);
      });
   }
}
exports.sendcartmail = async (req, res) => {
   res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
   res.setHeader('Access-Control-Allow-Origin', '*');
   let primary = mongoConnection.useDb(constants.DEFAULT_DB);
   var currentTimestamp = parseInt(Date.now() + 19800000);
   let allusers = await primary.model(constants.MODELS.users, userModel).find({ status: true, fake: { $ne: true } }).lean();
   async.forEachSeries(allusers, (user, next_user) => {
      (async () => {
         if (user && user.email && user.email.trim() != '' && user.email != null && user.email != undefined && /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(user.email)) {
            let checkCartExist = await primary.model(constants.MODELS.cart, cartModel).findOne({ createBy: new mongoose.Types.ObjectId(user._id) }).lean();
            if (checkCartExist && checkCartExist != null && checkCartExist.cartItem && checkCartExist.cartItem.length > 0) {
               async.forEachSeries(checkCartExist.cartItem, (variant, next_variant) => {
                  (async () => {
                     if (variant.emailsent < 3) {
                        var diff = currentTimestamp - variant.timestamp;
                        var diffInHours = diff / 1000 / 60 / 60;
                        var hourdeff = Math.abs(Math.round(diffInHours));
                        let variantData = await primary.model(constants.MODELS.variant, variantModel).findById(variant.variantId).populate({ path: 'productId', model: primary.model(constants.MODELS.product, productModel), select: 'en_product_name' }).lean();
                        let carthtml = `
                                <!DOCTYPE html>
<html lang="en">
   <head>
      <title>Abandonment Cart</title>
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
         font-size: 32px;
         line-height: 46px;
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
         letter-spacing: 0.02em;
         color: #151536;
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
                                 <tbody style="background-color: #3E6227;">
                                    <tr>
                                       <td class="column column-1" style="padding: 15px 18px; text-align: center;">
                                          <a href="https://magicshaircare.com/" style="display: inline-block; width: 100px; height: 100px; background-color: #FFFFFF; padding: 15px; border-radius: 50px;">
                                             <img src="https://magicshaircare.s3.ap-south-1.amazonaws.com/email/logo.png" width="70" height="70" alt="facebook"/>
                                          </a>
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
                                       <td style="text-align: center;" width="100%">
                                          <h1 style="margin-bottom: 12px;color: #3E6227; font-weight: 700;">Still Thinking About It? Your Cart is Waiting for You! 💆‍♀️</h1>
                                          <p style="color: #000; margin-bottom: 7px; margin-top: 30px;">Hey,</p>
                                          <p style="margin-top: 0;">We noticed you left something magical in your cart! Don’t miss out on the chance to give your hair the natural care it deserves with Magics Hair Care.</p>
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

                                          <table border="0" cellpadding="0" cellspacing="0" role="presentation" style=" mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word; width: 100%;">
                                             <tr>
                                                <td class="column column-1"
                                                   style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; font-weight: 400; text-align: center; vertical-align: top; border-top: 0px; border-right: 0px; border-bottom: 0px; border-left: 0px;">
                                                   <table border="0" cellpadding="0" cellspacing="0" class="heading_block block-2" role="presentation" style="mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;">
                                                      <tr>
                                                         <td>
                                                            <h2>💥 Complete Your Purchase Now:</h2>
                                                         </td>
                                                      </tr>
                                                   </table>
                                                   <table border="0" cellpadding="0" cellspacing="0" role="presentation" style=" mso-table-lspace: 0pt; mso-table-rspace: 0pt; word-break: break-word; width: 100%;">
                                                      <tr>
                                                         <td style="text-align: center;">
                                                            <ul style="margin-top: 15px;">
                                                               <li style="padding-bottom: 15px;">
                                                                  <span style="font-weight: 700; color: #3E6227;display: block; font-size: 26px;">${variantData.productId.en_product_name}</span>
                                                               </li>
                                                               <li style="padding-bottom: 10px;">
                                                                  <a href="https://magicshaircare.com/cartlist"><span style="font-weight: 700;color: #ffffff;border: 2px dashed #3E6227;display: inline-block;padding: 10px 30px;border-radius: 7px;font-size: 26px;letter-spacing: 2px;background-color: #3e6227;">Go To Cart</span></a>
                                                               </li>
                                                            </ul>
                                                         </td>
                                                      </tr>
                                                   </table>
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
                                                <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                   <p style="margin: 0; margin-bottom: 8px; font-size: 16px;line-height: 24px; text-align: center;">Need help with your order? We’re here to assist you with anything you need.</p>
                                                   <p style="margin: 0; margin-bottom: 8px; text-align: center;"><b>🛍️ [Complete My Order]</b></p>
                                                   <p style="margin: 0; margin-bottom: 15px; font-size: 16px;line-height: 24px; text-align: center;">Don’t let your hair miss out on this! 🌿</p>
                                                </td>
                                             </tr>
                                             <tr>
                                                <td style="margin-top: 20px; margin-bottom: 30px;display: block;">
                                                   <p style="margin: 0; text-align: left;">Best Regards,</p>
                                                   <p style="margin: 0; text-align: left;">The Magics Hair Care Team</p>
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
</html>
                                `;
                        let mailTransporter = nodemailer.createTransport({
                           service: 'gmail',
                           auth: {
                              user: process.env.EMAIL,
                              pass: process.env.PASSWORD
                           }
                        });
                        let mailDetails = {
                           from: process.env.EMAIL,
                           to: user.email,
                           subject: 'Still Thinking About It? Your Cart is Waiting for You! ',
                           html: carthtml
                        };
                        if (hourdeff >= 24 && hourdeff <= 48) {
                           mailTransporter.sendMail(mailDetails, function (error, data) {
                              (async () => {
                                 await primary.model(constants.MODELS.cart, cartModel).updateOne({ "_id": new mongoose.Types.ObjectId(checkCartExist._id), "cartItem.variantId": new mongoose.Types.ObjectId(variant.variantId) }, {
                                    $set: {
                                       "cartItem.$.emailsent": 1
                                    }
                                 });
                              })().catch((error) => {
                                 return responseManager.onError(error, res);
                              });
                           });
                        } else if (hourdeff >= 48 && hourdeff <= 72) {
                           mailTransporter.sendMail(mailDetails, function (error, data) {
                              (async () => {
                                 await primary.model(constants.MODELS.cart, cartModel).updateOne({ "_id": new mongoose.Types.ObjectId(checkCartExist._id), "cartItem.variantId": new mongoose.Types.ObjectId(variant.variantId) }, {
                                    $set: {
                                       "cartItem.$.emailsent": 2
                                    }
                                 });
                              })().catch((error) => {
                                 return responseManager.onError(error, res);
                              });
                           });
                        } else if (hourdeff >= 72) {
                           mailTransporter.sendMail(mailDetails, function (error, data) {
                              (async () => {
                                 await primary.model(constants.MODELS.cart, cartModel).updateOne({ "_id": new mongoose.Types.ObjectId(checkCartExist._id), "cartItem.variantId": new mongoose.Types.ObjectId(variant.variantId) }, {
                                    $set: {
                                       "cartItem.$.emailsent": 3
                                    }
                                 });
                              })().catch((error) => {
                                 return responseManager.onError(error, res);
                              });
                           });
                        }
                     }
                     next_variant();
                  })().catch((error) => {
                     return responseManager.onError(error, res);
                  });
               }, () => {
                  next_user();
               });
            } else {
               next_user();
            }
         } else {
            next_user();
         }
      })().catch((error) => {
         return responseManager.onError(error, res);
      })
   }, () => {
      return responseManager.onSuccess('Mail sent successfully...', 1, res);
   });
}
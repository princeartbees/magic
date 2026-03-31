const mongoose = require('mongoose');
const mongoConnection = require('../../../utilities/connection');
const constants = require('../../../utilities/constants');
const responseManager = require('../../../utilities/responseManager');
const productModel = require('../../../models/products.model');
const variantModel = require('../../../models/variants.model');
const blogModel = require('../../../models/blogs.model');
const path = require('path');
const fs = require('fs');
const async = require('async');
exports.generatesitemap = async (req, res) => {
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    res.setHeader('Access-Control-Allow-Origin', '*');
    const { routeslist } = req.body;
    let primary = mongoConnection.useDb(constants.DEFAULT_DB);
    let allvariants = await primary.model(constants.MODELS.variant, variantModel).find({ status: true }).lean();
    let allblogs = await primary.model(constants.MODELS.blogs, blogModel).find({ status: true }).lean();
    let frontend_url = process.env.FRONTEND_URL;
    let linksarray = [frontend_url];
    if (routeslist && Array.isArray(routeslist) && routeslist.length > 0) {
        async.forEachSeries(routeslist, (routesurl, next_routesurl) => {
            if (routesurl && routesurl.trim() != '' && routesurl != null && routesurl != undefined) {
                let urlpath = frontend_url + routesurl;
                if (!(linksarray.includes(urlpath))) {
                    linksarray.push(urlpath);
                }
            }
            next_routesurl();
        }, () => {
            async.forEachSeries(allvariants, (variant, next_variant) => {
                const variantlink = frontend_url + '/shop/productdetail/' + variant.search_tag;
                if (!(linksarray.includes(variantlink))) {
                    linksarray.push(variantlink);
                }
                next_variant();
            }, () => {
                async.forEachSeries(allblogs, (blog, next_blog) => {
                    const bloglink = frontend_url + '/stories/storydetail/' + blog.search_tag;
                    if (!(linksarray.includes(bloglink))) {
                        linksarray.push(bloglink);
                    }
                    next_blog();
                }, () => {
                    const today = new Date().toISOString();
                    const sitemap = `
                                <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
                                ${linksarray
                            .map((url) => {
                                return `
                                    <url>
                                      <loc>${url}</loc>
                                      <lastmod>${today}</lastmod>
                                      <priority>0.8</priority>
                                    </url>
                                  `;
                            })
                            .join("")}
                                </urlset>
                              `;
                    const outputFile = path.resolve(
                        __dirname,
                        "../../../../MHC_Angular/dist/MHC_Angular/browser/sitemap.xml"
                    );
                    fs.writeFileSync(outputFile, sitemap);
                    return responseManager.onSuccess('Sitemap generated successfully...', 1, res);
                });
            });
        });
    } else {
        return responseManager.badrequest({ message: 'Invalid routes list...!' }, res);
    }
}
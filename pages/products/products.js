// pages/products/products.js
var cart = require('../../services/cartService.js')
var productService = require('../../services/productService.js')
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {
        categoriesList: {},
        products: {},
        api: app.globalData.api
    },

    goProduct(e) {
        wx.navigateTo({
            url: 'product?id=' + e.currentTarget.dataset.id,
        })
    },
    addToCard(e) {
        var that = this
        var p = that.data.products[that.data.currentCategory]

        for (var i = 0; i < p.length; i++) {
            if (p[i].id == e.currentTarget.dataset.id) {
                cart.addItem(p[i], 1)
            }
        }
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this;
        productService.getProductByCategory(options.cid, productsIds => {
            that.setData({
                category: options.cid,
                products: []
            })
            for (var i = 0; i < productsIds.length; i++) {
                productService.getProduct(productsIds[i], p => {
                    if (p.available_for_order == 1) {
                        that.data.products.push(p)
                        that.setData({
                            products: that.data.products
                        })
                    }
                })
            }
            app.unload()
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})
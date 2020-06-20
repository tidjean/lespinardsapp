//index.js
const app = getApp()
var user = require('../../services/user.js')
var productService = require('../../services/productService.js')

Page({
    data: {
        api: app.globalData.api,
        products: {}
    },
    goProduct(e) {
        console.log(e.currentTarget.dataset.id)
        var that = this
        wx.navigateTo({
            url: '../products/product?id=' + e.currentTarget.dataset.id,
        })
    },
    onLoad: function() {
        // wx.removeStorageSync('products_id')
        // wx.removeStorageSync('products')
        var that = this
        app.loading()
        productService.getAllProducts(products => {
            user.getUser()

            that.setData({
                products
            })
            app.unload()
        })
    },
    

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function() {

    }
})
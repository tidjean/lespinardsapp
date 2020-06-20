var user = require('../../services/user.js')
var productService = require('../../services/productService.js')
var cartService = require('../../services/cartService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        product: {},
        api: app.globalData.api
    },
    showGallery(e) {
        var that = this
        var urls = []
        for (var i = 0; i < that.data.product.associations.images.length; i++) {
            urls.push(app.globalData.api + 'images/products/' + that.data.product.id + '/' + that.data.product.associations.images[i].id + '&ws_key=QCULH1XDMM6DZYGKPH9TW5N6KUWWHZR6')
        }
        wx.previewImage({
            current: e.currentTarget.dataset.id,
            urls: urls,
        })
    },
    // changeQuantity(e) {
    //     var that = this
    //     that.data.product.quantity = e.detail.value
    //     that.setData({
    //         product: that.data.product
    //     })
    // },
    addToCard() {
        var that = this
        // var quantity = that.data.product.quantity
        cartService.addItem(that.data.product, 1)
        that.setData({
            nbCart: cartService.getNbItems()
        })
    },
    goToCart() {
        wx.redirectTo({
            url: '/pages/cart/cart',
        });
    },
    addAndGo () {
        var that = this
        that.addToCard()
        that.goToCart()
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        app.loading()
        that.setData({
            nbCart: cartService.getNbItems()
        })
        productService.getProduct(options.id, p => {
            that.setData({
                product: p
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
        var that = this
        return {
            title: that.data.product.name,
            success: function(res) {},
            fail: function(res) {}
        }
    }
})
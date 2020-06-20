var user = require('../../services/user.js')
var cart = require('../../services/cartService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        cart: {},
        order: {},
        subtotal: 0,
        shipping: 0,
        api: app.globalData.api
    },
    removeItem(e) {
        var that = this
        cart.removeItem(e.currentTarget.dataset.id)
        that.getPrice()
    },
    changeQuantity(e) {
        var that = this
        cart.changeQuantity(e.currentTarget.dataset.id, e.detail.value)
        that.getPrice()
    },
    goProduct(e) {
        console.log(e.currentTarget.dataset.id)
        var that = this
        wx.navigateTo({
            url: '../products/product?id=' + e.currentTarget.dataset.id,
        })
    },
    pay() {
        cart.pay()
    },
    getPrice() {
        var that = this
        cart.getShippingFee(shipping => {
            var subtotal = cart.getTotal()
            if (shipping != 'loading') {
                var total = parseFloat(shipping) + parseFloat(subtotal)
            } else {
                var total = subtotal
            }
            total = parseFloat(total).toFixed(0)
            that.setData({
                cart: cart.getCart(),
                shipping: shipping,
                subtotal: subtotal,
                total: total
            })

        })
    },
    coupon(e) {
        // e.detail.value
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        that.getPrice()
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
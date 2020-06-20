var user = require('../../services/user.js')
var productService = require('../../services/productService.js')
var orderService = require('../../services/orderService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        api: app.globalData.api,
        order: {},
        address: {}
    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        user.getUser(userData => {
            app.loading()
            app.api({
                url: 'orders/' + options.id,
                success: function(res) {
                    that.setData({
                        order: res.order
                    })
                    app.unload()
                    app.api({
                        url: 'addresses/' + res.order.id_address_delivery,
                        success: function(resAddress) {
                            console.log(resAddress)
                            that.setData({
                                address: resAddress.address
                            })
                        }
                    })

                    //get the status of the order
                    orderService.getStatus(status => {
                        that.data.order.statusLang = status[that.data.order.current_state]
                        that.setData({
                            order: that.data.order
                        })
                    })

                    //get the full product information
                    var products = res.order.associations.order_rows
                    for (var i = 0; i < products.length; i++) {
                        productService.getProduct(products[i].product_id, p => {

                            for (var j = 0; j < that.data.order.associations.order_rows.length; j++) {
                                console.log(that.data.order.associations.order_rows[j].product_id, p.id, p)
                                if (that.data.order.associations.order_rows[j].product_id == p.id) {
                                    p.product_quantity = that.data.order.associations.order_rows[j].product_quantity
                                    that.data.order.associations.order_rows[j] = p
                                    that.setData({
                                        order: that.data.order
                                    })
                                }
                            }
                        })
                    }
                }
            })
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
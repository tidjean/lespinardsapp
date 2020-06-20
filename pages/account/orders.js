var user = require('../../services/user.js')
var orderService = require('../../services/orderService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        current_state: 2,
        orders: {}
    },
    getOrders() {
        var that = this
        user.getUser(userData => {
            app.api({
                url: 'orders',
                filters: [{
                    name: "id_customer",
                    value: userData.id
                }, ],
                sort: 'id_DESC',
                display: ['current_state', 'id', 'reference', 'total_paid', 'date_add'],
                success: function(res) {
                    var orders = {}
                    orderService.getStatus(status => {
                        for (var i = 0; i < res.orders.length; i++) {
                            res.orders[i].state = status[res.orders[i].current_state]
                            if (typeof orders[res.orders[i].current_state] == 'undefined') {
                                orders[res.orders[i].current_state] = []
                            }
                            orders[res.orders[i].current_state].push(res.orders[i])
                        }
                        that.setData({
                            orders: orders
                        })
                    })
                }
            })
        })
    },
    goOrders(e) {
        this.setData({
            current_state: e.currentTarget.dataset.status
        })
    },
    goOrder(e) {
        wx.redirectTo({
            url: '../account/order?id=' + e.currentTarget.dataset.id,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        that.setData({
            current_state: options.statusId
        })
        //get the orders
        that.getOrders()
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
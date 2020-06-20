var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        action: "register",
        user: null,
        orders:[]
    },
    bindGetUserInfo() {
        var that = this
        app.user = null;
        user.getUser(userData => {
            that.setData({
                action: 'login',
                user: userData
            })
        })
    },
    goOrders(e) {
        console.log(e)
        wx.redirectTo({
            url: '../account/orders?statusId=' + e.currentTarget.dataset.status,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        var t = wx.canIUse('button.open-type.getUserInfo')

        //get the user
        user.getUser(userData => {
            if (userData.account != 'registered') {
            that.setData({
                    action: 'register',
                    user: userData
                })

            } else {
                that.setData({
                    action: 'login',
                    user: userData
                })
            }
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
// pages/categories/categories.js
var app = getApp()
var productService = require('../../services/productService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        categories: {},
        category: 0
    },
    onTabsChange(e) {
        var that = this
        that.setData({
            category: e.detail.key
        })
    },
    goProduct(e) {
        console.log('ooo', e)
        wx.navigateTo({
            url: '../products/products?cid=' + e.currentTarget.dataset.id,
            complete: console.log
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this;
        productService.getCategories(categories => {
            //filter the categories by parent_id
            for (var i = 0; i < categories.length; i++) {
                if (typeof that.data.categories[categories[i].id_parent] == 'undefined') {
                    that.data.categories[categories[i].id_parent] = []
                }
                that.data.categories[categories[i].id_parent].push(categories[i])
            }
            that.setData({
                categories: that.data.categories,
                category: that.data.categories[2][0].id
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
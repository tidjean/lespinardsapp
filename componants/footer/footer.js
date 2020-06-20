var user = require('../../services/user.js')
var cart = require('../../services/cartService.js')

Component({
    /**
     * Component properties
     */
    properties: {
        tab: String,
        nbCart: Number
    },

    /**
     * Component initial data
     */
    data: {
        tab: "home",
        nbCart: 10
    },

    /**
     * Component methods
     */
    methods: {
        change: function(e) {
            switch (e.detail.key) {
                case 'home':
                    wx.navigateTo({
                        url: '/pages/index/index',
                    });
                    break;
                case 'account':
                    wx.navigateTo({
                        url: '/pages/account/account',
                    });
                    break;
                case 'product':
                    wx.navigateTo({
                        url: '/pages/categories/categories',
                    });
                    break;
                case 'cart':
                    wx.navigateTo({
                        url: '/pages/cart/cart',
                    });
                    break;
            }
        }
    },
    ready: function() {
        var that = this
        user.getUser(res => {
            // console.log('res user', res)
        })
        setInterval(e => {
            var nb = cart.getNbItems()
            that.setData({
                nbCart: nb
            })
        }, 1000)
    }
})
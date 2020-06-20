function getStatus(fnExec = function() {}) {
    var app = getApp()
    var status = wx.getStorageSync('orderStatus') || []
    if (status.length == 0) {
        app.api({
            url: 'order_states',
            display: ['name', 'id'],
            success: function(res) {
                var status = []
                for (var i = 0; i < res.order_states.length; i++) {
                    status[res.order_states[i].id] = res.order_states[i].name
                }
                wx.setStorageSync('orderStatus', status)
                fnExec(status)
            }
        })
    } else {
        fnExec(status)
    }
}

module.exports.getStatus = getStatus

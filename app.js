//app.js
App({
    onLaunch: function() {
        wx.removeStorageSync('products_id')
        wx.removeStorageSync('products')
        wx.removeStorageSync('categories')
        wx.removeStorageSync('deliveries')
        // wx.clearStorage()

        var cart = wx.getStorageSync('cart')
        if (cart == '') {
            wx.setStorageSync('cart', [])
        }

        wx.loadFontFace({
            family: 'AlibabaPuHuiTi-Bold',
            source: 'url("https://www.lespinards.com/modules/wechatApp/fonts/Alibaba-PuHuiTi-Bold.ttf")',
            success: console.log
        })

        wx.loadFontFace({
            family: 'AlibabaPuHuiTi-Heavy',
            source: 'url("https://www.lespinards.com/modules/wechatApp/fonts/Alibaba-PuHuiTi-Heavy.ttf")',
            success: console.log
        })
        wx.loadFontFace({
            family: 'AlibabaPuHuiTi-Light',
            source: 'url("https://www.lespinards.com/modules/wechatApp/fonts/Alibaba-PuHuiTi-Light.ttf")',
            success: console.log
        })
        wx.loadFontFace({
            family: 'AlibabaPuHuiTi-Medium',
            source: 'url("https://www.lespinards.com/modules/wechatApp/fonts/Alibaba-PuHuiTi-Medium.ttf")',
            success: console.log
        })
        wx.loadFontFace({
            family: 'AlibabaPuHuiTi-Regular',
            source: 'url("https://www.lespinards.com/modules/wechatApp/fonts/Alibaba-PuHuiTi-Regular.ttf")',
            success: console.log
        })
        wx.loadFontFace({
            family: 'NotoSerifJP-Bold',
            source: 'url("https://www.lespinards.com/modules/wechatApp/fonts/NotoSerifJP-Bold.otf")',
            success: console.log
        })

    },
    oBJtoXML(obj) {
        var that = this
        var xml = '';
        for (var prop in obj) {
            xml += obj[prop] instanceof Array ? '' : "<" + prop + ">";
            if (obj[prop] instanceof Array) {
                for (var array in obj[prop]) {
                    xml += "<" + prop + ">";
                    xml += that.oBJtoXML(new Object(obj[prop][array]));
                    xml += "</" + prop + ">";
                }
            } else if (typeof obj[prop] == "object") {
                xml += that.oBJtoXML(new Object(obj[prop]));
            } else {
                xml += obj[prop];
            }
            xml += obj[prop] instanceof Array ? '' : "</" + prop + ">";
        }
        var xml = xml.replace(/<\/?[0-9]{1,}>/g, '')
        return xml
    },
    api(d) {
        var app = getApp()
        var that = this

        if (typeof d.method == 'undefined' || d.method == '') {
            d.method = "GET"
        }

        var urlTax = d.url
        if (!d.fullUrl) {
            d.url = app.globalData.api + d.url
        }

        //set the filters
        var filters = '';
        if (typeof d.filters != 'undefined') {
            for (var i = 0; i < d.filters.length; i++) {
                filters += '&filter[' + d.filters[i].name + ']=' + d.filters[i].value
            }
        }


        //sort
        var sort = '';
        if (typeof d.sort != 'undefined') {
                sort += '&sort=[' + d.sort + ']' 
        }

        //set the display
        var display = ''
        if (typeof d.display != 'undefined' && d.display != '' && d.display != 'full') {
            display = '&display=[' + d.display.join(',') + ']'
        } else if (d.display == 'full') {
            display = '&display=full'
        }

        //setup the header and url
        var header = {
            "Authorization": "Basic UUNVTEgxWERNTTZEWllHS1BIOVRXNU42S1VXV0haUjY6"
        }
        var url = ''
        if (d.method != 'GET') {
            d.data = '<?xml version="1.0" encoding="UTF-8"?><prestashop xmlns:xlink="http://www.w3.org/1999/xlink">' + that.oBJtoXML(d.data) + "</prestashop>"
            header["Content-Type"] = "application/x-www-form-urlencoded"
            url = d.url + '?output_format=JSON'
        } else {
            url = d.url + '?output_format=JSON' + display + filters + sort
        }
        wx.request({
            url: url,
            data: d.data,
            method: d.method,
            header: header,
            success: function(res) {

                //do not apply taxes for the delivery
                var tax = true
                if (urlTax == 'deliveries') {
                    tax = false
                }
                d.success(that.language(res.data, tax), d.extraData);
            },
            fail: d.fail,
            complete: d.complete,
        })
    },
    language(v, tax) {
        var that = this
        if (typeof v == 'object' && v != null) {
            var keys = Object.keys(v);
            var list = ['name', 'description_short', 'description']
            for (var i = 0; i, i < keys.length; i++) {
                if (list.includes(keys[i])) {
                    if (typeof v[keys[i]] == 'object') {
                        v[keys[i]][1].value = v[keys[i]][1].value.split('<p ').join('<p class="p" ');
                        v[keys[i]][1].value = v[keys[i]][1].value.split('<p>').join('<p class="p">');
                        
                        v[keys[i]] = v[keys[i]][1].value.split('<img ').join('<img class="imageBo" ');
                    }
                } else if (keys[i] == 'price' || keys[i] == 'total_paid' || keys[i] == 'total_shipping' || keys[i] == 'total_products') {
                    var p = 0.0
                    console.log(tax)
                    if (tax) {
                        p = parseFloat(v[keys[i]]) * 1.1299996836000886
                    } else {
                        p = parseFloat(v[keys[i]])
                    }
                    v[keys[i]] = p.toFixed(0)
                } else if (typeof v[keys[i]] == 'object') {
                    v[keys[i]] = that.language(v[keys[i]], tax)
                }
            }
        }
        return v
    },
    loading() {
        wx.showLoading({
            title: '装货',
            mask: true,
        })
        wx.showNavigationBarLoading()
    },
    unload() {
        wx.hideLoading()
        wx.hideNavigationBarLoading()
    },
    globalData: {
        userInfo: null,
        api: 'https://www.lespinards.com/api/',
        // api: 'http://QCULH1XDMM6DZYGKPH9TW5N6KUWWHZR6@127.0.0.1/api/',
    }
})
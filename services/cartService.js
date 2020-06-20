var app = getApp()
var user = require('../services/user.js')

function addItem(item, quantity) {
    var cart = getCart()
    var testAlreadyInCart = false
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].id == item.id) {
            testAlreadyInCart = true
            cart[i].quantity = parseFloat(cart[i].quantity) + parseFloat(quantity)
        }
    }
    if (!testAlreadyInCart) {
        var i = {
            id: item.id,
            name: item.name,
            quantity: 0,
            price: item.price,
            id_default_image: item.id_default_image
        }
        i.quantity = quantity
        cart.push(i)
    }
    wx.setStorageSync('cart', cart)
}

function getCart() {
    var cart = wx.getStorageSync('cart') || []
    return cart
}

function getNbItems() {
    var cart = getCart()
    var count = 0
    for (var i = 0; i < cart.length; i++) {
        count += cart[i].quantity
    }
    return count
}


function changeQuantity(id, qt) {
    var cart = getCart()
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].id == id) {
            cart[i].quantity = qt
        }
    }
    wx.setStorageSync('cart', cart)
}


function getTotal(id, qt) {
    var cart = getCart()
    var total = 0
    for (var i = 0; i < cart.length; i++) {
        total += cart[i].price * cart[i].quantity
    }
    total = parseFloat(total).toFixed(0);
    return total
}

function removeItem(id) {
    var cart = getCart()
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].id == id) {
            cart.splice(i, 1)
        }
    }
    wx.setStorageSync('cart', cart)
}

function getShippingFee(fnExec = function() {}) {
    var cart = getCart()
    if (cart.length == 0) {
        fnExec('0.00')
    } else {
        var deliveries = wx.getStorageSync('deliveries') || null
        if (deliveries == null) {
            var carrier_id = 0;
            app.api({
                url: 'carriers',
                method: "GET",
                filters: [{
                    name: "deleted",
                    value: 0
                }],
                display: ['id', 'name'],
                success: resCarriers => {
                    for (var i = 0; i < resCarriers.carriers.length; i++) {
                        if (resCarriers.carriers[i].name == 'SF express') {
                            carrier_id = resCarriers.carriers[i].id
                        }
                    }

                    app.api({
                        url: 'deliveries',
                        method: "GET",
                        filters: [{
                            name: "id_carrier",
                            value: carrier_id
                        }],
                        display: ['id_range_weight', 'price'],
                        success: resDeliveries => {
                            app.api({
                                url: 'weight_ranges',
                                method: "GET",
                                filters: [{
                                    name: "id_carrier",
                                    value: carrier_id
                                }],
                                display: ['id', 'delimiter1', 'delimiter2'],
                                success: resWeightRanges => {
                                    deliveries = []
                                    for (var i = 0; i < resWeightRanges.weight_ranges.length; i++) {
                                        for (var j = 0; j < resDeliveries.deliveries.length; j++) {
                                            if (resDeliveries.deliveries[j]['id_range_weight'] == resWeightRanges.weight_ranges[i]['id']) {
                                                var tmp = {
                                                    price: resDeliveries.deliveries[j].price,
                                                    d1: resWeightRanges.weight_ranges[i]['delimiter1'],
                                                    d2: resWeightRanges.weight_ranges[i]['delimiter2'],
                                                }
                                                deliveries.push(tmp)
                                            }
                                        }
                                    }
                                    wx.setStorageSync('deliveries', deliveries)
                                    getShippingFee(fnExec)
                                }
                            })
                        }
                    })
                }
            })
        } else {
            var cart = getCart()
            var qt = 0
            for (var i = 0; i < cart.length; i++) {
                qt += cart[i].quantity
            }
            var t = false
            for (var i = 0; i < deliveries.length; i++) {
                if (qt >= deliveries[i].d1 && qt < deliveries[i].d2) {
                    fnExec(deliveries[i].price)
                    t = true
                }
            }
            if (!t) {
                fnExec(deliveries[deliveries.length - 1].price)
            }
            // return deliveries[deliveries.length - 1].price
        }
    }
}



function pay() {
    user.getUser(userData => {
        console.log(userData)
        if (userData.account != 'registered') {
            wx.showModal({
                title: '未连接',
                content: '',
                showCancel: false,
                confirmText: '好',
                confirmColor: '',
                success: function(res) {
                    wx.redirectTo({
                        url: '../account/account',
                    })
                },
            })
        } else {
            console.log('uid', userData)
            app.order = {}
            app.order.uid = userData.id

            getAddress()
            app.unload()
        }
    })
}

function getAddress() {
    wx.chooseAddress({
        success: function(resGetAdd) {
            var data = {
                address: {
                    id_customer: app.order.uid,
                    id_country: "5",
                    alias: "delivery",
                    lastname: resGetAdd.userName,
                    firstname: resGetAdd.userName,
                    address1: resGetAdd.provinceName + ', ' + resGetAdd.countyName + ', ' + resGetAdd.detailInfo,
                    city: resGetAdd.cityName,
                    postcode: resGetAdd.postalCode,
                    phone: resGetAdd.telNumber
                }
            }

            //first test if the address doesnt already exist
            var filters = []
            for (var prop in data.address) {
                var tmp = {
                    name: prop,
                    value: data.address[prop]
                }
                filters.push(tmp)
            }
            app.api({
                url: 'addresses',
                method: "GET",
                filters: filters,
                success: resGetAddress => {
                    console.log('addressGet', resGetAddress)

                    //create the address
                    if (typeof resGetAddress.addresses != 'undefined' && resGetAddress.addresses.length > 0) {
                        app.order.addressId = resGetAddress.addresses[0].id
                        setOrder()
                    } else {
                        //add address
                        app.api({
                            url: 'addresses',
                            method: "POST",
                            data: data,
                            success: resAddress => {
                                app.order.addressId = resAddress.address.id
                                setOrder()
                            }
                        })
                    }
                }
            })
        },
        fail: function(res) {},
        complete: function(res) {},
    })
}

function setOrder() {
    console.log(app.order)
    app.loading()
    var cart = getCart()
    user.getUser(userData => {
        var cart_rows = []
        var order_rows = []
        for (var i = 0; i < cart.length; i++) {
            var tmp = {
                id_product: cart[i].id,
                quantity: cart[i].quantity,
                id_product_attribute: 0,
                id_address_delivery: app.order.addressId,
            }
            cart_rows.push(tmp)
            var tmp2 = {
                id_product: cart[i].id,
                quantity: cart[i].quantity,
                id_product_attribute: 0,
            }
            order_rows.push(tmp)
        }
        var data = {
            id_address_delivery: app.order.addressId,
            id_address_invoice: app.order.addressId,
            id_currency: 1,
            id_customer: app.order.uid,
            id_lang: 3,
            associations: {
                cart_rows: {
                    cart_rows: cart_rows
                }
            }
        }
        app.api({
            url: 'carts',
            method: "POST",
            data: {
                cart: data
            },
            success: resCart => {
                console.log('CartPost', resCart)
                if (typeof resCart.cart != 'undefined') {
                    app.order.cartId = resCart.cart.id
                    var subtotal = getTotal()
                    getShippingFee(shipping => {
                        if (shipping != 'loading') {
                            var total = parseFloat(shipping) + parseFloat(subtotal)
                        } else {
                            var total = subtotal
                        }
                        var data = {
                            id_address_delivery: app.order.addressId,
                            id_address_invoice: app.order.addressId,
                            id_currency: 1,
                            id_cart: resCart.cart.id,
                            id_customer: app.order.uid,
                            id_lang: 3,
                            id_carrier: 3,
                            current_state: 14,
                            module: 'weixinpay',
                            payment: '微信支付',
                            total_paid: total,
                            total_paid_real: total,
                            total_products: subtotal,
                            total_products_wt: subtotal,
                            total_shipping: shipping,
                            conversion_rate: 1,
                            associations: {
                                order_rows: {
                                    order_rows: order_rows
                                }
                            }
                        }
                        app.api({
                            url: 'orders',
                            method: "POST",
                            data: {
                                order: data
                            },
                            success: resOrder => {
                                console.log('orderPost', resOrder)
                                app.api({
                                    url: "orders/" + resOrder.order.id,
                                    success: resO => {
                                        console.log('order:', resO)
                                        app.api({
                                            url: 'wOpenId/prepaid/' + total + '/' + resO.order.reference + '/' + userData.openId + '/' + resOrder.order.id,
                                            success: resPrepaid => {
                                                console.log('res:', resPrepaid)
                                                wx.requestPayment({
                                                    timeStamp: resPrepaid.obj.timeStamp,
                                                    nonceStr: resPrepaid.obj.nonceStr,
                                                    package: resPrepaid.obj.package,
                                                    signType: 'MD5',
                                                    paySign: resPrepaid.obj.paySign,
                                                    success: function(resPayed) {
                                                        app.unload()
                                                        wx.showModal({
                                                            title: '事务成功',
                                                            content: '谢谢您选择醉八仙Les Pinards自然酒做有品质的选择.',
                                                            showCancel: false,
                                                            confirmText: "Ok",
                                                            success: function(res2) {
                                                                app.unload()
                                                                app.order = {}
                                                                wx.clearStorageSync('cart')
                                                                wx.reLaunch({
                                                                    url: '../account/orders?statusId=2',
                                                                })
                                                            }
                                                        });
                                                    },
                                                    fail: function(res) {
                                                        app.unload()
                                                    },
                                                })
                                            }
                                        })
                                    }
                                })
                            }
                        })
                    })
                }
            }
        })
    })
}

module.exports.addItem = addItem
module.exports.getCart = getCart
module.exports.getNbItems = getNbItems
module.exports.changeQuantity = changeQuantity
module.exports.getTotal = getTotal
module.exports.removeItem = removeItem
module.exports.getShippingFee = getShippingFee
module.exports.pay = pay
function getCategories(fnEx = function () {}) {
    var app = getApp()

    var categoriesStorage = wx.getStorageSync('categories') || []
    if (categoriesStorage.length == 0) {

        app.api({
            url: 'categories',
            filters: [{
                    name: "active",
                    value: 1
                },
                {
                    name: "level_depth",
                    value: '[2,3]'
                }
            ],
            display: 'full',
            success: function (res) {
                var c = []
                var p = []
                for (var i = 0; i < res.categories.length; i++) {
                    c.push(res.categories[i])
                    p[res.categories[i].id] = []
                }
                wx.setStorageSync('categories', c);
                wx.setStorageSync('products', p);
                fnEx(c)
            }
        })
    } else {
        fnEx(categoriesStorage)
    }
}

function getProductByCategory(cid, fnEx = function () {}) {
    var app = getApp()
    app.loading()

    getCategories(categories => {
        for (var i = 0; i < categories.length; i++) {
            if (categories[i].id == cid) {
                var productFilter = []
                if (categories[i].nb_products_recursive > 0) {
                    var productsList = categories[i].associations.products
                    for (var j = 0; j < productsList.length; j++) {
                        productFilter.push(productsList[j].id)
                    }
                }
                fnEx(productFilter)
            }
        }
    })
}


function getProduct(id, fnEx = function () {}) {
    var app = getApp()
    var products = wx.getStorageSync('products_id') || {}
    if (typeof products[id] == 'undefined' || products[id] == null) {
        app.api({
            url: 'products/' + id,
            success: function (res) {
                products[id] = res.product;
                wx.setStorageSync('products_id', products)
                fnEx(products[id])
            }
        })
    } else {
        fnEx(products[id])
    }
}

function getAllProducts(fnEx = function () {}) {
    var app = getApp()
    app.api({
        url: 'products',
        display: 'full',
        filters: [{
            name: "available_for_order",
            value: 1
        }],
        success: function (res) {
            console.log(res)
            var products = wx.getStorageSync('products_id') || {}
            for (var i = 0; i < res.products.length; i++) {
                products[res.products[i].id] = res.products[i];
            }
            wx.setStorageSync('products_id', products)
            fnEx(products)
        }
    })
}

module.exports.getCategories = getCategories
module.exports.getProductByCategory = getProductByCategory
module.exports.getProduct = getProduct
module.exports.getAllProducts = getAllProducts
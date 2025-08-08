const sequelize = require("../sequelize");
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const Notification = require('./Notification');
const Announce = require('./Announce');
const Tag = require('./Tag');
const Favorite = require('./Favorite');
const Order = require("./Order");
const Category = require("./Category");
const Product = require("./Product");
const Cart = require("./Cart");
const CartItem = require("./CartItem");
const AnnounceImage = require("./AnnounceImage");
const ProductImage = require("./ProductImage");

// User - Announce (1:*)
User.hasMany(Announce, { foreignKey: "userId", onDelete: "CASCADE" });
Announce.belongsTo(User, { foreignKey: "userId" });

// User - Cart (1:*)
User.hasMany(Cart, { foreignKey: "userId", onDelete: "CASCADE" });
Cart.belongsTo(User, { foreignKey: "userId" });

// User - Favorite - Announce (*:*)
User.belongsToMany(Announce, { through: Favorite });
Announce.belongsToMany(User, { through: Favorite });

// User - Notification (1:*)
User.hasMany(Notification, { foreignKey: "userId", onDelete: "CASCADE" });
Notification.belongsTo(User, { foreignKey: "userId" });

// User - Order (1:*)
User.hasMany(Order, { foreignKey: "userId", onDelete: "CASCADE" });
Order.belongsTo(User, { foreignKey: "userId" });

// User - Order (1:*)
User.hasMany(Order, { foreignKey: "sellerId", onDelete: "CASCADE" });
Order.belongsTo(User, { foreignKey: "sellerId" });

// User (Seller) - Order (1:*)
User.hasMany(Order, { foreignKey: "sellerId", as: 'SellerOrders', onDelete: "CASCADE" });
Order.belongsTo(User, { foreignKey: "sellerId", as: 'Seller' });

// User - Product (1:*)
User.hasMany(Product, { foreignKey: "userId", onDelete: "CASCADE" });
Product.belongsTo(User, { foreignKey: "userId" });

// User - RefreshToken (1:*)
User.hasMany(RefreshToken, { foreignKey: "userId", onDelete: "CASCADE" });
RefreshToken.belongsTo(User, { foreignKey: "userId" });

// Announce - Image (1:*)
Announce.hasMany(AnnounceImage, { foreignKey: "announceId", onDelete: "CASCADE" });
AnnounceImage.belongsTo(Announce, { foreignKey: "announceId" });

// Announce - Tag (*:*)
Announce.belongsToMany(Tag, { through: 'announce_tags' });
Tag.belongsToMany(Announce, { through: 'announce_tags' });

// Cart - CartItem (1:*)
Cart.hasMany(CartItem, { foreignKey: "cartId", onDelete: "CASCADE" });
CartItem.belongsTo(Cart, { foreignKey: "cartId" });

// Category - Product (1:*)
Category.hasMany(Product, { foreignKey: "categoryId", onDelete: "CASCADE" });
Product.belongsTo(Category, { foreignKey: "categoryId" });

// Order - CartItem (1:*)
Order.hasMany(CartItem, { foreignKey: { name: "orderId", allowNull: true }, onDelete: "SET NULL" });
CartItem.belongsTo(Order, { foreignKey: { name: "orderId", allowNull: true } });

// Product - CartItem (1:*)
Product.hasMany(CartItem, { foreignKey: "productId", onDelete: "CASCADE" });
CartItem.belongsTo(Product, { foreignKey: "productId" });

// Product - Image (1:*)
Product.hasMany(ProductImage, { foreignKey: "productId", onDelete: "CASCADE" });
ProductImage.belongsTo(Product, { foreignKey: "productId" });

module.exports = {
    User,
    RefreshToken,
    Notification,
    Announce,
    AnnounceImage,
    ProductImage,
    Tag,
    Favorite,
    Order,
    Category,
    Product,
    Cart,
    CartItem,
    sequelize
};
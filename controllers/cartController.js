const { Cart, CartItem, Product, User, Order } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../sequelize');

// Create a new cart or get the current active cart
exports.getOrCreateCart = async (req, res) => {
  try {
    // Find the user's active cart (in LOADING status)
    let cart = await Cart.findOne({
      where: {
        userId: req.user.id,
        status: 'LOADING'
      }
    });

    // If no active cart exists, create a new one
    if (!cart) {
      cart = await Cart.create({
        userId: req.user.id,
        status: 'LOADING',
        total: 0
      });
    }

    // Get cart items with product details
    const cartItems = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [{
        model: Product,
        include: [{ model: User, attributes: ['id', 'fullname', 'email', 'phone'] }]
      }]
    });

    res.json({
      cart,
      items: cartItems
    });
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération du panier',
      error: error.message
    });
  }
};

// Add a product to the cart
exports.addToCart = async (req, res) => {
  const { productId, quantity } = req.body;
  
  if (!productId || !quantity || quantity < 1) {
    return res.status(400).json({ message: 'ProductId et quantity sont requis' });
  }

  const transaction = await sequelize.transaction();

  try {
    // Find the product
    const product = await Product.findByPk(productId);
    if (!product) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Produit non trouvé' });
    }

    // Check stock availability
    if (product.stock < quantity) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Stock insuffisant' });
    }

    // Find or create user's active cart
    let cart = await Cart.findOne({
      where: {
        userId: req.user.id,
        status: 'LOADING'
      },
      transaction
    });

    if (!cart) {
      cart = await Cart.create({
        userId: req.user.id,
        status: 'LOADING',
        total: 0
      }, { transaction });
    }

    // Check if product already in cart
    let cartItem = await CartItem.findOne({
      where: {
        cartId: cart.id,
        productId
      },
      transaction
    });

    const itemTotal = product.price * quantity;

    if (cartItem) {
      // Update existing cart item
      cartItem.quantity += parseInt(quantity);
      cartItem.total = product.price * cartItem.quantity;
      await cartItem.save({ transaction });
    } else {
      // Create new cart item
      cartItem = await CartItem.create({
        cartId: cart.id,
        productId,
        quantity: parseInt(quantity),
        total: itemTotal
      }, { transaction });
    }

    // Update cart total
    const cartItems = await CartItem.findAll({
      where: { cartId: cart.id },
      transaction
    });

    const cartTotal = cartItems.reduce((sum, item) => sum + parseFloat(item.total), 0);
    await cart.update({ total: cartTotal }, { transaction });

    await transaction.commit();

    res.status(201).json({
      message: 'Produit ajouté au panier',
      cart,
      item: cartItem
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      message: 'Erreur lors de l\'ajout au panier',
      error: error.message
    });
  }
};

// Update cart item quantity
exports.updateCartItem = async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity < 0) {
    return res.status(400).json({ message: 'Quantité invalide' });
  }

  const transaction = await sequelize.transaction();

  try {
    // Find the cart item
    const cartItem = await CartItem.findOne({
      where: { id: itemId },
      include: [{ model: Cart }],
      transaction
    });

    if (!cartItem) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Article non trouvé dans le panier' });
    }

    // Check if the cart belongs to the user
    if (cartItem.Cart.userId !== req.user.id) {
      await transaction.rollback();
      return res.status(403).json({ message: 'Non autorisé' });
    }

    // If quantity is 0, remove the item
    if (quantity === 0) {
      await cartItem.destroy({ transaction });
    } else {
      // Get the product to calculate the new total
      const product = await Product.findByPk(cartItem.productId, { transaction });
      
      // Check stock availability
      if (product.stock < quantity) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Stock insuffisant' });
      }

      // Update the cart item
      await cartItem.update({
        quantity,
        total: product.price * quantity
      }, { transaction });
    }

    // Update cart total
    const cartItems = await CartItem.findAll({
      where: { cartId: cartItem.cartId },
      transaction
    });

    const cartTotal = cartItems.reduce((sum, item) => sum + parseFloat(item.total), 0);
    await Cart.update({ total: cartTotal }, { 
      where: { id: cartItem.cartId },
      transaction 
    });

    await transaction.commit();

    res.json({
      message: quantity === 0 ? 'Article supprimé du panier' : 'Quantité mise à jour',
      cartId: cartItem.cartId,
      itemId: cartItem.id,
      quantity
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      message: 'Erreur lors de la mise à jour du panier',
      error: error.message
    });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  const { itemId } = req.params;
  const transaction = await sequelize.transaction();

  try {
    // Find the cart item
    const cartItem = await CartItem.findOne({
      where: { id: itemId },
      include: [{ model: Cart }],
      transaction
    });

    if (!cartItem) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Article non trouvé dans le panier' });
    }

    // Check if the cart belongs to the user
    if (cartItem.Cart.userId !== req.user.id) {
      await transaction.rollback();
      return res.status(403).json({ message: 'Non autorisé' });
    }

    const cartId = cartItem.cartId;

    // Remove the cart item
    await cartItem.destroy({ transaction });

    // Update cart total
    const cartItems = await CartItem.findAll({
      where: { cartId },
      transaction
    });

    const cartTotal = cartItems.reduce((sum, item) => sum + parseFloat(item.total), 0);
    await Cart.update({ total: cartTotal }, { 
      where: { id: cartId },
      transaction 
    });

    await transaction.commit();

    res.json({
      message: 'Article supprimé du panier',
      cartId,
      itemId
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      message: 'Erreur lors de la suppression de l\'article',
      error: error.message
    });
  }
};

// Clear the cart
exports.clearCart = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    // Find the user's active cart
    const cart = await Cart.findOne({
      where: {
        userId: req.user.id,
        status: 'LOADING'
      },
      transaction
    });

    if (!cart) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Panier non trouvé' });
    }

    // Remove all items from the cart
    await CartItem.destroy({
      where: { cartId: cart.id },
      transaction
    });

    // Reset cart total
    await cart.update({ total: 0 }, { transaction });

    await transaction.commit();

    res.json({
      message: 'Panier vidé avec succès',
      cart
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      message: 'Erreur lors de la suppression du panier',
      error: error.message
    });
  }
};

// Complete the cart and create orders
exports.completeCart = async (req, res) => {
  const { deliveryAddress, deliveryLocation } = req.body;
  const transaction = await sequelize.transaction();

  try {
    // Find the user's active cart with items
    const cart = await Cart.findOne({
      where: {
        userId: req.user.id,
        status: 'LOADING'
      },
      transaction
    });

    if (!cart) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Panier actif non trouvé' });
    }

    // Get all cart items with product details
    const cartItems = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [{
        model: Product,
        include: [{ model: User, as: 'seller' }]
      }],
      transaction
    });

    if (cartItems.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ message: 'Le panier est vide' });
    }

    // Group cart items by seller (product owner)
    const itemsBySeller = {};
    
    for (const item of cartItems) {
      const sellerId = item.Product.userId;
      
      if (!itemsBySeller[sellerId]) {
        itemsBySeller[sellerId] = [];
      }
      
      itemsBySeller[sellerId].push(item);
    }

    // Create an order for each seller
    const orders = [];
    
    for (const sellerId in itemsBySeller) {
      const sellerItems = itemsBySeller[sellerId];
      const orderTotal = sellerItems.reduce((sum, item) => sum + parseFloat(item.total), 0);
      
      // Create the order
      const order = await Order.create({
        userId: req.user.id,
        sellerId: parseInt(sellerId),
        status: 'PENDING',
        total: orderTotal,
        deliveryAddress,
        deliveryLocation
      }, { transaction });
      
      // Associate cart items with this order
      for (const item of sellerItems) {
        await item.update({ orderId: order.id }, { transaction });
      }
      
      orders.push(order);
    }

    // Mark the cart as completed
    await cart.update({ status: 'COMPLETED' }, { transaction });

    await transaction.commit();

    res.status(201).json({
      message: 'Commandes créées avec succès',
      orders
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      message: 'Erreur lors de la création des commandes',
      error: error.message
    });
  }
};

// Get user's cart history
exports.getCartHistory = async (req, res) => {
  try {
    const carts = await Cart.findAll({
      where: {
        userId: req.user.id,
        status: 'COMPLETED'
      },
      include: [{
        model: CartItem,
        include: [{ model: Product }]
      }],
      order: [['updatedAt', 'DESC']]
    });

    res.json(carts);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération de l\'historique',
      error: error.message
    });
  }
};
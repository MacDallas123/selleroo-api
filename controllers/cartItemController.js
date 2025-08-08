const { CartItem, Cart, Product } = require('../models');
const sequelize = require('../sequelize');

// Get all items in a cart
exports.getCartItems = async (req, res) => {
  try {
    const { cartId } = req.params;
    
    // Verify cart exists and belongs to user
    const cart = await Cart.findOne({
      where: {
        id: cartId,
        userId: req.user.id
      }
    });
    
    if (!cart) {
      return res.status(404).json({ message: 'Panier non trouvé' });
    }
    
    const cartItems = await CartItem.findAll({
      where: { cartId },
      include: [{ model: Product }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(cartItems);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération des articles du panier',
      error: error.message
    });
  }
};

// Get a specific cart item
exports.getCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const cartItem = await CartItem.findOne({
      where: { id: itemId },
      include: [
        { model: Product },
        { model: Cart }
      ]
    });
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Article non trouvé' });
    }
    
    // Check if the cart belongs to the user
    if (cartItem.Cart.userId !== req.user.id) {
      return res.status(403).json({ message: 'Non autorisé' });
    }
    
    res.json(cartItem);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération de l\'article',
      error: error.message
    });
  }
};

// Calculate cart totals
exports.calculateCartTotals = async (cartId, transaction) => {
  const cartItems = await CartItem.findAll({
    where: { cartId },
    transaction
  });
  
  const cartTotal = cartItems.reduce((sum, item) => sum + parseFloat(item.total), 0);
  
  await Cart.update(
    { total: cartTotal },
    { where: { id: cartId }, transaction }
  );
  
  return cartTotal;
};
const { Order, CartItem, Product, User } = require('../models');
const { Op } = require('sequelize');

// Get all orders for the current user
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [{
        model: CartItem,
        include: [{ model: Product }]
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération des commandes',
      error: error.message
    });
  }
};

// Get a specific order
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: [{
        model: CartItem,
        include: [{
          model: Product,
          include: [{ model: User, attributes: ['id', 'fullname', 'email', 'phone'] }]
        }]
      }]
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération de la commande',
      error: error.message
    });
  }
};

// Get all orders for a seller (products owned by the seller)
exports.getSellerOrders = async (req, res) => {
  try {
    // Find all orders where the current user is the seller
    const orders = await Order.findAll({
      where: { sellerId: req.user.id },
      include: [{
        model: CartItem,
        include: [{
          model: Product
        }]
      }, {
        model: User,
        attributes: ['id', 'fullname', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération des commandes vendeur',
      error: error.message
    });
  }
};

// Update order status (for sellers)
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'DELIVERED'];
  
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Statut invalide' });
  }
  
  try {
    // Find the order
    const order = await Order.findByPk(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' });
    }
    
    // Check if the current user is the seller for this order
    if (order.sellerId !== req.user.id) {
      return res.status(403).json({ message: 'Non autorisé' });
    }
    
    // Update the order status
    await order.update({ status });
    
    res.json({
      message: 'Statut de la commande mis à jour',
      order
    });
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
};

// Cancel an order (for buyers)
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
        status: 'PENDING' // Can only cancel pending orders
      }
    });
    
    if (!order) {
      return res.status(404).json({ 
        message: 'Commande non trouvée ou ne peut pas être annulée' 
      });
    }
    
    await order.update({ status: 'CANCELLED' });
    
    res.json({
      message: 'Commande annulée avec succès',
      order
    });
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de l\'annulation de la commande',
      error: error.message
    });
  }
};

// Get order statistics for admin
exports.getOrderStats = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Non autorisé' });
    }
    
    const totalOrders = await Order.count();
    
    const ordersByStatus = await Order.count({
      group: ['status']
    });
    
    const recentOrders = await Order.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, attributes: ['id', 'fullname', 'email'] }]
    });
    
    res.json({
      totalOrders,
      ordersByStatus,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération des statistiques',
      error: error.message
    });
  }
};
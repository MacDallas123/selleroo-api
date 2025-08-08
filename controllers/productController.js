const { Product, Category } = require('../models');
const { Op } = require('sequelize');

// Create a new product
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, categoryId } = req.body;
    
    // Validate category if provided
    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({ message: 'Catégorie non trouvée' });
      }
    }
    
    const product = await Product.create({
      name,
      description,
      price,
      stock,
      categoryId
    });
    
    res.status(201).json({
      message: 'Produit créé avec succès',
      product
    });
  } catch (error) {
    res.status(400).json({
      message: 'Impossible de créer le produit',
      error: error.message
    });
  }
};

// Get all products with optional filtering
exports.getProducts = async (req, res) => {
  try {
    const { name, categoryId, minPrice, maxPrice, inStock } = req.query;
    
    // Build filter conditions
    const whereConditions = {};
    
    if (name) {
      whereConditions.name = { [Op.like]: `%${name}%` };
    }
    
    if (categoryId) {
      whereConditions.categoryId = categoryId;
    }
    
    if (minPrice || maxPrice) {
      whereConditions.price = {};
      if (minPrice) whereConditions.price[Op.gte] = minPrice;
      if (maxPrice) whereConditions.price[Op.lte] = maxPrice;
    }
    
    if (inStock === 'true') {
      whereConditions.stock = { [Op.gt]: 0 };
    }
    
    const products = await Product.findAll({
      where: whereConditions,
      include: [{ model: Category }]
    });
    
    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération des produits',
      error: error.message
    });
  }
};

// Get a single product by ID
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Category }]
    });
    
    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération du produit',
      error: error.message
    });
  }
};

// Update a product
exports.updateProduct = async (req, res) => {
  try {
    const { name, description, price, stock, categoryId } = req.body;
    
    const product = await Product.findByPk(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }
    
    // Validate category if provided
    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({ message: 'Catégorie non trouvée' });
      }
    }
    
    await product.update({
      name: name || product.name,
      description: description || product.description,
      price: price || product.price,
      stock: stock !== undefined ? stock : product.stock,
      categoryId: categoryId || product.categoryId
    });
    
    res.json({
      message: 'Produit mis à jour avec succès',
      product
    });
  } catch (error) {
    res.status(400).json({
      message: 'Impossible de mettre à jour le produit',
      error: error.message
    });
  }
};

// Delete a product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }
    
    await product.destroy();
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la suppression du produit',
      error: error.message
    });
  }
};
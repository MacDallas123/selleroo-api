const { Product, Category } = require('../models');
const { Op } = require('sequelize');

// Create a new product
exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    // Create Category
    const [category, created] = await Category.findOrCreate({ name, description });

    if(!created) {
        return res.status(400).json({ message: "Cette categorie existe déjà" })
    }
    
    res.status(201).json({
      message: 'Categorie créée avec succès',
      category
    });
  } catch (error) {
    res.status(400).json({
      message: 'Impossible de créer la categorie',
      error: error.message
    });
  }
};

// Get all categories with optional filtering
exports.getCategories = async (req, res) => {
  try {
    const { name } = req.query;
    

    // Build filter conditions
    const whereConditions = {};
    
    if (name) {
      whereConditions.name = { [Op.like]: `%${name}%` };
    }
    
    const categories = await Category.findAll({
      where: whereConditions
    });
    
    res.json(categories);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération des categories',
      error: error.message
    });
  }
};

// Get a single category by ID
exports.getCategory = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Categorie non trouvé' });
    }
    
    res.json(category);
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la récupération du produit',
      error: error.message
    });
  }
};

// Update a category
exports.updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    const category = await Category.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Categorie non trouvé' });
    }
    
    await category.update({
      name: name || category.name,
      description: description || category.description
    });
    
    res.json({
      message: 'Categorie mise à jour avec succès',
      category
    });
  } catch (error) {
    res.status(400).json({
      message: 'Impossible de mettre à jour la categorie',
      error: error.message
    });
  }
};

// Delete a product
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Product.findByPk(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Categorie non trouvé' });
    }
    
    await category.destroy();
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({
      message: 'Erreur lors de la suppression de la categorie',
      error: error.message
    });
  }
};
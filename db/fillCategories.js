const { Category } = require("../models");

const fillCategories = async () => {
    const defaultCategories = [
        {
            name: "Électronique",
            description: "Appareils électroniques, gadgets, accessoires technologiques et équipements numériques"
        },
        {
            name: "Vêtements", 
            description: "Mode, accessoires vestimentaires et articles de prêt-à-porter pour tous"
        },
        {
            name: "Maison & Jardin",
            description: "Mobilier, décoration, articles ménagers et équipements pour l'extérieur"
        },
        {
            name: "Livres",
            description: "Ouvrages littéraires, manuels scolaires, magazines et publications diverses"
        },
        {
            name: "Sports & Loisirs",
            description: "Équipements sportifs, matériel de loisirs et accessoires d'activités récréatives"
        },
        {
            name: "Jouets & Jeux",
            description: "Jeux éducatifs, jouets pour enfants et divertissements ludiques"
        },
        {
            name: "Beauté & Soins personnels",
            description: "Produits cosmétiques, soins du corps et articles d'hygiène personnelle"
        },
        {
            name: "Automobile",
            description: "Pièces détachées, accessoires et équipements pour véhicules"
        },
        {
            name: "Santé & Bien-être",
            description: "Produits de santé, compléments alimentaires et articles de bien-être"
        },
        {
            name: "Alimentation & Boissons",
            description: "Produits alimentaires, boissons et articles d'épicerie fine"
        }
    ];

    // Check if categories already exist
    const existingCategories = await Category.findAll();
    if(existingCategories.length > 0) return;

    // Create categories
    for(const category of defaultCategories) {
        await Category.create({
            name: category.name,
            description: category.description
        });
    }

    console.log("Catégories de produits par défaut configurées avec succès");
}

module.exports = fillCategories;

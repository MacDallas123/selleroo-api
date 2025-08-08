const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const cartItemController = require('../controllers/cartItemController');
const auth = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     Cart:
 *       type: object
 *       required:
 *         - status
 *         - total
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the cart
 *         userId:
 *           type: integer
 *           description: The user ID who owns the cart
 *         status:
 *           type: string
 *           enum: [LOADING, COMPLETED]
 *           description: The cart status
 *         total:
 *           type: number
 *           description: The total amount of the cart
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the cart was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the cart was last updated
 *     CartItem:
 *       type: object
 *       required:
 *         - cartId
 *         - productId
 *         - quantity
 *         - total
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the cart item
 *         cartId:
 *           type: integer
 *           description: The cart ID this item belongs to
 *         productId:
 *           type: integer
 *           description: The product ID in this cart item
 *         orderId:
 *           type: integer
 *           description: The order ID this item belongs to (if any)
 *         quantity:
 *           type: integer
 *           description: The quantity of the product
 *         total:
 *           type: number
 *           description: The total price for this item
 */

/**
 * @swagger
 * /api/carts:
 *   get:
 *     summary: Get the current user's active cart or create a new one
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: The active cart with items
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 cart:
 *                   $ref: '#/components/schemas/Cart'
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CartItem'
 */
router.get('/', auth, cartController.getOrCreateCart);

/**
 * @swagger
 * /api/carts/add:
 *   post:
 *     summary: Add a product to the cart
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: integer
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       201:
 *         description: Product added to cart
 */
router.post('/add', auth, cartController.addToCart);

/**
 * @swagger
 * /api/carts/items/{itemId}:
 *   put:
 *     summary: Update cart item quantity
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         schema:
 *           type: integer
 *         required: true
 *         description: The cart item id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quantity
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Cart item updated or removed if quantity is 0
 */
router.put('/items/:itemId', auth, cartController.updateCartItem);

/**
 * @swagger
 * /api/carts/items/{itemId}:
 *   delete:
 *     summary: Remove an item from the cart
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         schema:
 *           type: integer
 *         required: true
 *         description: The cart item id
 *     responses:
 *       200:
 *         description: Item removed from cart
 */
router.delete('/items/:itemId', auth, cartController.removeFromCart);

/**
 * @swagger
 * /api/carts/clear:
 *   delete:
 *     summary: Clear all items from the cart
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared successfully
 */
router.delete('/clear', auth, cartController.clearCart);

/**
 * @swagger
 * /api/carts/complete:
 *   post:
 *     summary: Complete the cart and create orders
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               deliveryAddress:
 *                 type: string
 *               deliveryLocation:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [Point]
 *                   coordinates:
 *                     type: array
 *                     items:
 *                       type: number
 *     responses:
 *       201:
 *         description: Orders created successfully
 */
router.post('/complete', auth, cartController.completeCart);

/**
 * @swagger
 * /api/carts/history:
 *   get:
 *     summary: Get user's cart history
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of completed carts
 */
router.get('/history', auth, cartController.getCartHistory);

/**
 * @swagger
 * /api/carts/{cartId}/items:
 *   get:
 *     summary: Get all items in a cart
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cartId
 *         schema:
 *           type: integer
 *         required: true
 *         description: The cart id
 *     responses:
 *       200:
 *         description: List of cart items
 */
router.get('/:cartId/items', auth, cartItemController.getCartItems);

/**
 * @swagger
 * /api/carts/items/{itemId}/details:
 *   get:
 *     summary: Get details of a specific cart item
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         schema:
 *           type: integer
 *         required: true
 *         description: The cart item id
 *     responses:
 *       200:
 *         description: Cart item details
 */
router.get('/items/:itemId/details', auth, cartItemController.getCartItem);

module.exports = router;
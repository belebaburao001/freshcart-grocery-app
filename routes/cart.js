const express = require('express');
const router = express.Router();
const products = require('../data/products.json');

// In-memory cart storage
let cart = [];

// GET /api/cart — Get current cart with computed totals
router.get('/', (req, res) => {
  const cartWithDetails = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product: product || null,
      subtotal: product ? +(product.price * item.quantity).toFixed(2) : 0
    };
  }).filter(item => item.product !== null);

  const subtotal = +cartWithDetails.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2);
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);
  const itemCount = cartWithDetails.reduce((sum, item) => sum + item.quantity, 0);

  res.json({
    items: cartWithDetails,
    subtotal,
    tax,
    total,
    itemCount
  });
});

// POST /api/cart — Add item to cart
router.post('/', (req, res) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return res.status(400).json({ error: 'productId is required' });
  }

  const product = products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (!product.inStock) {
    return res.status(400).json({ error: 'Product is out of stock' });
  }

  const existingItem = cart.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({ productId, quantity });
  }

  res.status(201).json({ message: 'Item added to cart', cart });
});

// PUT /api/cart/:productId — Update item quantity
router.put('/:productId', (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (quantity === undefined || quantity < 0) {
    return res.status(400).json({ error: 'Valid quantity is required' });
  }

  const itemIndex = cart.findIndex(item => item.productId === productId);
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  if (quantity === 0) {
    cart.splice(itemIndex, 1);
    return res.json({ message: 'Item removed from cart', cart });
  }

  cart[itemIndex].quantity = quantity;
  res.json({ message: 'Cart updated', cart });
});

// DELETE /api/cart/:productId — Remove item from cart
router.delete('/:productId', (req, res) => {
  const { productId } = req.params;
  const itemIndex = cart.findIndex(item => item.productId === productId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  cart.splice(itemIndex, 1);
  res.json({ message: 'Item removed from cart', cart });
});

// DELETE /api/cart — Clear entire cart
router.delete('/', (req, res) => {
  cart = [];
  res.json({ message: 'Cart cleared', cart });
});

// Export cart reference for orders
module.exports = router;
module.exports.getCart = () => cart;
module.exports.clearCart = () => { cart = []; };

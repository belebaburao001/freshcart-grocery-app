const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const products = require('../data/products.json');
const cartModule = require('./cart');

// In-memory orders storage
const orders = [];

// POST /api/orders — Place an order from current cart
router.post('/', (req, res) => {
  const { customer } = req.body;

  if (!customer || !customer.name || !customer.email || !customer.address) {
    return res.status(400).json({
      error: 'Customer details required: name, email, address'
    });
  }

  const cart = cartModule.getCart();
  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // Build order items with prices
  const orderItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      productId: item.productId,
      name: product ? product.name : 'Unknown',
      quantity: item.quantity,
      price: product ? product.price : 0,
      subtotal: product ? +(product.price * item.quantity).toFixed(2) : 0
    };
  });

  const subtotal = +orderItems.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2);
  const tax = +(subtotal * 0.08).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);

  const order = {
    id: `ORD-${uuidv4().slice(0, 8).toUpperCase()}`,
    items: orderItems,
    customer,
    subtotal,
    tax,
    total,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  orders.push(order);

  // Clear the cart after placing the order
  cartModule.clearCart();

  res.status(201).json(order);
});

// GET /api/orders — List all orders
router.get('/', (req, res) => {
  res.json(orders);
});

// GET /api/orders/:id — Get single order
router.get('/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

module.exports = router;

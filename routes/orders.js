const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route  POST /api/orders  (place a new order - requires login)
// body: { items: [{ productId, quantity }], shippingAddress }
//
// Note: stock is validated and decremented per-item with a guarded update
// (rather than a multi-document transaction), so this works against a
// standalone MongoDB instance and not just a replica set.
router.post('/', protect, async (req, res) => {
  const { items, shippingAddress } = req.body;
  const decrementedProductIds = []; // for manual rollback if something later fails

  try {
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!item.productId || !quantity || quantity < 1) {
        throw new Error('Each item needs a valid productId and quantity');
      }

      // Atomically decrement stock only if enough is available
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!product) {
        const existing = await Product.findById(item.productId);
        if (!existing) throw new Error(`Product not found: ${item.productId}`);
        throw new Error(`Not enough stock for "${existing.name}". Available: ${existing.stock}`);
      }

      decrementedProductIds.push({ id: product._id, quantity });

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
      });
      totalAmount += product.price * quantity;
    }

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      totalAmount,
      shippingAddress,
    });

    res.status(201).json(order);
  } catch (err) {
    // Roll back any stock we already decremented before the failure
    for (const { id, quantity } of decrementedProductIds) {
      await Product.findByIdAndUpdate(id, { $inc: { stock: quantity } }).catch(() => {});
    }
    res.status(400).json({ message: err.message || 'Failed to place order' });
  }
});

// @route  GET /api/orders/my  (order history for logged-in user)
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

// @route  GET /api/orders/:id  (single order detail - must belong to user)
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: 'Invalid order id', error: err.message });
  }
});

module.exports = router;

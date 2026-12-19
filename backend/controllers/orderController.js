const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const generateOrderId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ORD-${timestamp}-${rand}`;
};

// POST /api/orders
const createOrder = async (req, res, next) => {
  const decremented = [];

  try {
    const { products: items, shippingAddress } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.address
    ) {
      return res.status(400).json({
        message: 'Full name, phone number, and delivery address are required.',
      });
    }

    // Aggregate quantities in case duplicate productIds were sent
    const quantityMap = new Map();
    for (const item of items) {
      const pid = String(item.productId || item._id || '');
      if (!mongoose.Types.ObjectId.isValid(pid)) {
        return res.status(400).json({ message: 'Invalid product ID in cart.' });
      }
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Product quantity must be a positive integer.' });
      }
      quantityMap.set(pid, (quantityMap.get(pid) || 0) + qty);
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const [productId, quantity] of quantityMap.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        // Roll back any already decremented stock
        for (const rollback of decremented) {
          await Product.findByIdAndUpdate(rollback.productId, {
            $inc: { stock: rollback.quantity },
          });
        }
        const existing = await Product.findById(productId);
        if (!existing) {
          return res.status(404).json({ message: 'One of the products no longer exists.' });
        }
        return res.status(400).json({
          message: `Insufficient stock for "${existing.name}". Only ${existing.stock} available.`,
        });
      }

      decremented.push({ productId, quantity });

      const lineTotal = Number((updatedProduct.price * quantity).toFixed(2));
      totalAmount = Number((totalAmount + lineTotal).toFixed(2));

      orderItems.push({
        productId: updatedProduct._id,
        name: updatedProduct.name,
        price: updatedProduct.price,
        quantity,
        image: updatedProduct.image,
      });
    }

    const order = await Order.create({
      orderId: generateOrderId(),
      userId: req.user._id,
      products: orderItems,
      shippingAddress: {
        fullName: String(shippingAddress.fullName).trim(),
        phone: String(shippingAddress.phone).trim(),
        address: String(shippingAddress.address).trim(),
        city: shippingAddress.city ? String(shippingAddress.city).trim() : '',
        postalCode: shippingAddress.postalCode ? String(shippingAddress.postalCode).trim() : '',
      },
      totalAmount,
      paymentMethod: 'Cash on Delivery',
      orderStatus: 'Pending',
    });

    res.status(201).json({ order });
  } catch (error) {
    for (const rollback of decremented) {
      await Product.findByIdAndUpdate(rollback.productId, {
        $inc: { stock: rollback.quantity },
      }).catch(() => {});
    }
    next(error);
  }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const query = mongoose.Types.ObjectId.isValid(req.params.id)
      ? { _id: req.params.id }
      : { orderId: req.params.id };

    const order = await Order.findOne(query).populate('userId', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const isOwner = order.userId._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order.' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders (Admin)
const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// PUT /api/orders/:id/status (Admin)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowedStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Restore stock if transitioning to Cancelled from a non-cancelled state
    if (orderStatus === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.products) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.orderStatus = orderStatus;
    await order.save();

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};

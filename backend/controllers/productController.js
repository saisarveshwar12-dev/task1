const Product = require('../models/Product');

// GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const { search, category, sort, featured, minPrice, maxPrice, inStock } = req.query;
    const filter = {};

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'name_asc') sortOption = { name: 1 };
    else if (sort === 'rating_desc') sortOption = { rating: -1 };

    const products = await Product.find(filter).sort(sortOption);
    res.json({ products, count: products.length });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

// POST /api/products (Admin)
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      image,
      stock,
      featured,
    } = req.body;

    if (!name || !description || price === undefined || !category || !image || stock === undefined) {
      return res.status(400).json({
        message: 'Name, description, price, category, image, and stock are required.',
      });
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);
    const numericOriginal = originalPrice ? Number(originalPrice) : null;

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Price must be a non-negative number.' });
    }
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: 'Stock must be a non-negative integer.' });
    }
    if (numericOriginal !== null && (Number.isNaN(numericOriginal) || numericOriginal < 0)) {
      return res.status(400).json({ message: 'Original price must be a non-negative number.' });
    }

    const product = await Product.create({
      name: String(name).trim(),
      description: String(description).trim(),
      price: numericPrice,
      originalPrice: numericOriginal,
      category,
      image: String(image).trim(),
      stock: numericStock,
      featured: Boolean(featured),
    });

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

// PUT /api/products/:id (Admin)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const {
      name,
      description,
      price,
      originalPrice,
      category,
      image,
      stock,
      featured,
    } = req.body;

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Price must be a non-negative number.' });
      }
      product.price = numericPrice;
    }

    if (originalPrice !== undefined) {
      if (originalPrice === null || originalPrice === '') {
        product.originalPrice = null;
      } else {
        const numericOriginal = Number(originalPrice);
        if (Number.isNaN(numericOriginal) || numericOriginal < 0) {
          return res.status(400).json({ message: 'Original price must be a non-negative number.' });
        }
        product.originalPrice = numericOriginal;
      }
    }

    if (stock !== undefined) {
      const numericStock = Number(stock);
      if (!Number.isInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({ message: 'Stock must be a non-negative integer.' });
      }
      product.stock = numericStock;
    }

    if (name !== undefined) product.name = String(name).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = String(image).trim();
    if (featured !== undefined) product.featured = Boolean(featured);

    await product.save();
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/products/:id (Admin)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};

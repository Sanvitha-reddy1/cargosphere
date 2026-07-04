import Product from '../models/Product.js';
import { mockProducts } from '../utils/mockDb.js';

// Get all products with search, filter, sorting, and pagination
export const getProducts = async (req, res) => {
  try {
    const { search, category, sort, page = 1, limit = 100 } = req.query;

    if (global.useMockDb) {
      let filtered = [...mockProducts];

      // Search filter
      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(p => 
          p.productName.toLowerCase().includes(searchLower) ||
          p.sku.toLowerCase().includes(searchLower) ||
          (p.description && p.description.toLowerCase().includes(searchLower))
        );
      }

      // Category filter
      if (category && category !== 'All') {
        filtered = filtered.filter(p => p.category === category);
      }

      // Sorting
      if (sort) {
        if (sort === 'name-asc') {
          filtered.sort((a, b) => a.productName.localeCompare(b.productName));
        } else if (sort === 'name-desc') {
          filtered.sort((a, b) => b.productName.localeCompare(a.productName));
        } else if (sort === 'sku-asc') {
          filtered.sort((a, b) => a.sku.localeCompare(b.sku));
        } else if (sort === 'sku-desc') {
          filtered.sort((a, b) => b.sku.localeCompare(a.sku));
        } else if (sort === 'weight-asc') {
          filtered.sort((a, b) => a.weight - b.weight);
        } else if (sort === 'weight-desc') {
          filtered.sort((a, b) => b.weight - a.weight);
        }
      } else {
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      // Pagination
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skipNum = (pageNum - 1) * limitNum;
      const paginated = filtered.slice(skipNum, skipNum + limitNum);

      return res.json({
        success: true,
        products: paginated,
        pagination: {
          total: filtered.length,
          page: pageNum,
          pages: Math.ceil(filtered.length / limitNum)
        }
      });
    }

    const query = {};

    // Search filter
    if (search) {
      query.$or = [
        { productName: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort) {
      if (sort === 'name-asc') sortOptions = { productName: 1 };
      else if (sort === 'name-desc') sortOptions = { productName: -1 };
      else if (sort === 'sku-asc') sortOptions = { sku: 1 };
      else if (sort === 'sku-desc') sortOptions = { sku: -1 };
      else if (sort === 'weight-asc') sortOptions = { weight: 1 };
      else if (sort === 'weight-desc') sortOptions = { weight: -1 };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get product by ID
export const getProductById = async (req, res) => {
  try {
    if (global.useMockDb) {
      const product = mockProducts.find(p => p._id === req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.json({ success: true, product });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a new product
export const createProduct = async (req, res) => {
  try {
    const {
      productName,
      sku,
      category,
      description,
      length,
      width,
      height,
      weight,
      inventoryQuantity,
      fragile,
      stackable,
      rotatable,
      maxStackCount,
      priority,
      image
    } = req.body;

    if (global.useMockDb) {
      const existingProduct = mockProducts.find(p => p.sku === sku.toUpperCase());
      if (existingProduct) {
        return res.status(400).json({ success: false, message: `Product with SKU ${sku} already exists` });
      }

      const newProduct = {
        _id: `prd-${Math.random().toString(36).substr(2, 9)}`,
        productName,
        sku: sku.toUpperCase(),
        category,
        description,
        dimensions: {
          length: parseFloat(length),
          width: parseFloat(width),
          height: parseFloat(height)
        },
        weight: parseFloat(weight),
        inventoryQuantity: parseInt(inventoryQuantity),
        fragile: fragile === true || fragile === 'true',
        stackable: stackable === true || stackable === 'true',
        rotatable: rotatable === true || rotatable === 'true',
        maxStackCount: parseInt(maxStackCount || 10),
        priority: priority || 'Medium',
        image: image || '',
        barcode: `BAR-${sku.toUpperCase()}`,
        qrCode: `QR-${sku.toUpperCase()}`,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockProducts.push(newProduct);
      return res.status(201).json({ success: true, product: newProduct });
    }

    // Check SKU uniqueness
    const existingProduct = await Product.findOne({ sku: sku.toUpperCase() });
    if (existingProduct) {
      return res.status(400).json({ success: false, message: `Product with SKU ${sku} already exists` });
    }

    const product = new Product({
      productName,
      sku: sku.toUpperCase(),
      category,
      description,
      dimensions: {
        length: parseFloat(length),
        width: parseFloat(width),
        height: parseFloat(height)
      },
      weight: parseFloat(weight),
      inventoryQuantity: parseInt(inventoryQuantity),
      fragile: fragile === true || fragile === 'true',
      stackable: stackable === true || stackable === 'true',
      rotatable: rotatable === true || rotatable === 'true',
      maxStackCount: parseInt(maxStackCount || 10),
      priority: priority || 'Medium',
      image: image || '',
      barcode: `BAR-${sku.toUpperCase()}`,
      qrCode: `QR-${sku.toUpperCase()}`
    });

    await product.save();
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update an existing product
export const updateProduct = async (req, res) => {
  try {
    const {
      productName,
      sku,
      category,
      description,
      length,
      width,
      height,
      weight,
      inventoryQuantity,
      fragile,
      stackable,
      rotatable,
      maxStackCount,
      priority,
      image
    } = req.body;

    if (global.useMockDb) {
      const product = mockProducts.find(p => p._id === req.params.id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }

      if (sku && sku.toUpperCase() !== product.sku) {
        const existingProduct = mockProducts.find(p => p.sku === sku.toUpperCase());
        if (existingProduct) {
          return res.status(400).json({ success: false, message: `Product with SKU ${sku} already exists` });
        }
        product.sku = sku.toUpperCase();
      }

      if (productName) product.productName = productName;
      if (category) product.category = category;
      if (description !== undefined) product.description = description;
      if (length) product.dimensions.length = parseFloat(length);
      if (width) product.dimensions.width = parseFloat(width);
      if (height) product.dimensions.height = parseFloat(height);
      if (weight) product.weight = parseFloat(weight);
      if (inventoryQuantity !== undefined) product.inventoryQuantity = parseInt(inventoryQuantity);
      if (fragile !== undefined) product.fragile = fragile === true || fragile === 'true';
      if (stackable !== undefined) product.stackable = stackable === true || stackable === 'true';
      if (rotatable !== undefined) product.rotatable = rotatable === true || rotatable === 'true';
      if (maxStackCount !== undefined) product.maxStackCount = parseInt(maxStackCount);
      if (priority) product.priority = priority;
      if (image !== undefined) product.image = image;

      product.updatedAt = new Date();
      return res.json({ success: true, product });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // SKU check if changed
    if (sku && sku.toUpperCase() !== product.sku) {
      const existingProduct = await Product.findOne({ sku: sku.toUpperCase() });
      if (existingProduct) {
        return res.status(400).json({ success: false, message: `Product with SKU ${sku} already exists` });
      }
      product.sku = sku.toUpperCase();
    }

    if (productName) product.productName = productName;
    if (category) product.category = category;
    if (description !== undefined) product.description = description;
    if (length) product.dimensions.length = parseFloat(length);
    if (width) product.dimensions.width = parseFloat(width);
    if (height) product.dimensions.height = parseFloat(height);
    if (weight) product.weight = parseFloat(weight);
    if (inventoryQuantity !== undefined) product.inventoryQuantity = parseInt(inventoryQuantity);
    if (fragile !== undefined) product.fragile = fragile === true || fragile === 'true';
    if (stackable !== undefined) product.stackable = stackable === true || stackable === 'true';
    if (rotatable !== undefined) product.rotatable = rotatable === true || rotatable === 'true';
    if (maxStackCount !== undefined) product.maxStackCount = parseInt(maxStackCount);
    if (priority) product.priority = priority;
    if (image !== undefined) product.image = image;

    await product.save();
    res.json({ success: true, product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete a product
export const deleteProduct = async (req, res) => {
  try {
    if (global.useMockDb) {
      const idx = mockProducts.findIndex(p => p._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      mockProducts.splice(idx, 1);
      return res.json({ success: true, message: 'Product deleted successfully' });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

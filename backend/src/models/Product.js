import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: true,
    trim: true
  },
  sku: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  dimensions: {
    length: { type: Number, required: true }, // in meters
    width: { type: Number, required: true },  // in meters
    height: { type: Number, required: true }  // in meters
  },
  weight: {
    type: Number, // in kg
    required: true
  },
  inventoryQuantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  fragile: {
    type: Boolean,
    default: false
  },
  stackable: {
    type: Boolean,
    default: true
  },
  rotatable: {
    type: Boolean,
    default: true
  },
  maxStackCount: {
    type: Number,
    default: 10
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  image: {
    type: String,
    default: ''
  },
  barcode: {
    type: String,
    default: ''
  },
  qrCode: {
    type: String,
    default: ''
  },
  warehouseLocation: {
    zone: { type: String, default: 'Zone A' },
    rack: { type: String, default: 'Rack 1' },
    shelf: { type: String, default: 'Shelf 1' }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  if (!this.barcode) {
    this.barcode = `BAR-${this.sku}`;
  }
  if (!this.qrCode) {
    this.qrCode = `QR-${this.sku}`;
  }
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;

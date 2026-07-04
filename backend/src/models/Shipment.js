import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema({
  shipmentId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  destination: {
    type: String,
    required: true,
    trim: true
  },
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  deliveryAddress: {
    type: String,
    required: true,
    trim: true
  },
  deliveryPriority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  expectedDeliveryDate: {
    type: Date,
    required: true
  },
  truck: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Truck',
    required: true
  },
  driverName: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: [
      'Pending',
      'Planning',
      'Loading Plan Generated',
      'Loading Started',
      'Loading Completed',
      'Delivered',
      'Cancelled'
    ],
    default: 'Pending'
  },
  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      }
    }
  ],
  loadingPlan: {
    truckUtilization: { type: Number, default: 0 }, // weight utilization %
    spaceUtilization: { type: Number, default: 0 }, // volume utilization %
    unusedSpace: { type: Number, default: 0 },       // in m³
    totalWeight: { type: Number, default: 0 },       // in kg
    remainingCapacity: { type: Number, default: 0 }, // in kg
    estimatedLoadingTime: { type: Number, default: 0 }, // in minutes
    estimatedUnloadingTime: { type: Number, default: 0 }, // in minutes
    suggestedSequence: [
      {
        step: { type: Number },
        action: { type: String },
        packages: [{ type: String }] // SKUs
      }
    ],
    warnings: [{ type: String }],
    packedItems: [
      {
        productId: { type: String },
        productName: { type: String },
        sku: { type: String },
        length: { type: Number },
        width: { type: Number },
        height: { type: Number },
        weight: { type: Number },
        fragile: { type: Boolean },
        priority: { type: String },
        x: { type: Number },
        y: { type: Number },
        z: { type: Number }
      }
    ]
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
shipmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Shipment = mongoose.model('Shipment', shipmentSchema);
export default Shipment;

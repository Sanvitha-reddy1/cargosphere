import mongoose from 'mongoose';

const truckSchema = new mongoose.Schema({
  truckName: {
    type: String,
    required: true,
    trim: true
  },
  truckNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  truckType: {
    type: String,
    required: true,
    trim: true
  },
  capacity: {
    type: Number, // in kg
    required: true
  },
  interiorDimensions: {
    length: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  exteriorDimensions: {
    length: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  maximumWeight: {
    type: Number, // in kg
    required: true
  },
  driverName: {
    type: String,
    required: true,
    trim: true
  },
  licenseNumber: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['Available', 'In Transit', 'Maintenance'],
    default: 'Available'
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
truckSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const Truck = mongoose.model('Truck', truckSchema);
export default Truck;

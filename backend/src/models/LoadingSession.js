import mongoose from 'mongoose';

const loadingSessionSchema = new mongoose.Schema({
  shipment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shipment',
    required: true,
    unique: true
  },
  worker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Loading Started', 'Loading Completed'],
    default: 'Loading Started'
  },
  loadedItems: [
    {
      sku: { type: String, required: true },
      boxLabel: { type: String, required: true },
      packedIndex: { type: Number, required: true },
      scannedAt: { type: Date, default: Date.now }
    }
  ],
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  historyLogs: [
    {
      action: { type: String, required: true }, // 'scan_success', 'scan_error', 'placement_confirmed', 'session_completed'
      boxLabel: { type: String },
      sku: { type: String },
      workerName: { type: String },
      status: { type: String }, // 'Success', 'Error'
      message: { type: String },
      timestamp: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

const LoadingSession = mongoose.model('LoadingSession', loadingSessionSchema);
export default LoadingSession;

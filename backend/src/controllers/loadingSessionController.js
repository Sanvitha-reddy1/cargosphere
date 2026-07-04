import LoadingSession from '../models/LoadingSession.js';
import Shipment from '../models/Shipment.js';
import Product from '../models/Product.js';
import { mockLoadingSessions, mockShipments, mockProducts, mockTrucks } from '../utils/mockDb.js';

// Helper to populate mock shipments (similar to shipmentController)
const populateMockShipment = (shipment) => {
  if (!shipment) return null;
  const truckObj = mockTrucks.find(t => t._id === shipment.truck);
  const populatedProducts = (shipment.products || []).map(p => {
    const prodObj = mockProducts.find(prod => prod._id === p.product);
    return {
      _id: p._id,
      product: prodObj ? { ...prodObj } : null,
      quantity: p.quantity
    };
  });
  return {
    ...shipment,
    truck: truckObj ? { ...truckObj } : null,
    products: populatedProducts
  };
};

// Get assigned shipments for worker dashboard
export const getAssignedShipments = async (req, res) => {
  try {
    const statuses = ['Planning', 'Loading Plan Generated', 'Loading Started', 'Loading Completed'];
    
    if (global.useMockDb) {
      const shipments = mockShipments
        .filter(s => statuses.includes(s.status))
        .map(s => populateMockShipment(s));
      return res.json({ success: true, shipments });
    }

    const shipments = await Shipment.find({ status: { $in: statuses } })
      .populate('truck')
      .populate('products.product');

    res.json({ success: true, shipments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get or create active loading session
export const getSessionState = async (req, res) => {
  try {
    const { shipmentId } = req.params;

    let shipment;
    let session;

    if (global.useMockDb) {
      shipment = mockShipments.find(s => s._id === shipmentId);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }
      shipment = populateMockShipment(shipment);
      session = mockLoadingSessions.find(s => s.shipment === shipmentId);
    } else {
      shipment = await Shipment.findById(shipmentId)
        .populate('truck')
        .populate('products.product');
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }
      session = await LoadingSession.findOne({ shipment: shipmentId }).populate('worker', 'name');
    }

    if (!session) {
      return res.json({
        success: true,
        sessionExists: false,
        shipment,
        progress: {
          totalBoxes: shipment.loadingPlan?.packedItems?.length || 0,
          loadedBoxes: 0,
          remainingBoxes: shipment.loadingPlan?.packedItems?.length || 0,
          percentage: 0,
          status: shipment.status
        }
      });
    }

    // Calculate progress and current group
    const packedItems = shipment.loadingPlan?.packedItems || [];
    const loadedCount = session.loadedItems.length;
    const remainingCount = Math.max(0, packedItems.length - loadedCount);
    const percentage = packedItems.length > 0 ? Math.round((loadedCount / packedItems.length) * 100) : 0;

    // Group items based on sequence sequence (suggestedSequence steps)
    // If suggestedSequence is not populated, split packedItems into 3 equal steps
    const suggestedSequence = shipment.loadingPlan?.suggestedSequence || [];
    let currentStep = 1;
    let nextGroupItems = [];

    if (suggestedSequence.length > 0) {
      // Find which step we are currently in based on loaded boxLabels
      const loadedLabels = new Set(session.loadedItems.map(item => item.boxLabel));
      let stepFound = false;

      for (const seqStep of suggestedSequence) {
        const stepLabels = seqStep.packages || [];
        const stepUnloaded = stepLabels.filter(label => !loadedLabels.has(label));
        
        if (stepUnloaded.length > 0) {
          currentStep = seqStep.step;
          nextGroupItems = packedItems.filter(item => stepLabels.includes(item.sku + '-' + (packedItems.indexOf(item) + 1)) || stepLabels.includes(item.sku) || stepLabels.includes(item.boxLabel || ''));
          // Fallback if sequence parsing fails, filter by current index group
          if (nextGroupItems.length === 0) {
            nextGroupItems = packedItems.slice(loadedCount, loadedCount + 3);
          }
          stepFound = true;
          break;
        }
      }

      if (!stepFound) {
        currentStep = suggestedSequence.length;
        nextGroupItems = [];
      }
    } else {
      // Default grouping: 3 items per group
      currentStep = Math.floor(loadedCount / 3) + 1;
      nextGroupItems = packedItems.slice(Math.floor(loadedCount / 3) * 3, Math.floor(loadedCount / 3) * 3 + 3);
    }

    // Estimate completion time: 2 minutes per remaining box
    const estimatedRemainingTime = remainingCount * 2;

    res.json({
      success: true,
      sessionExists: true,
      session,
      shipment,
      progress: {
        totalBoxes: packedItems.length,
        loadedBoxes: loadedCount,
        remainingBoxes: remainingCount,
        percentage,
        currentStep,
        nextGroupItems,
        estimatedRemainingTime,
        status: shipment.status
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Start a loading session
export const startSession = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const workerId = req.user?.id || 'usr-102'; // fallback for mock
    const workerName = req.user?.name || 'James Smith';

    let shipment;
    let session;

    if (global.useMockDb) {
      shipment = mockShipments.find(s => s._id === shipmentId);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }
      shipment.status = 'Loading Started';
      shipment.updatedAt = new Date();

      session = mockLoadingSessions.find(s => s.shipment === shipmentId);
      if (!session) {
        session = {
          _id: `ses-${Math.random().toString(36).substr(2, 9)}`,
          shipment: shipmentId,
          worker: workerId,
          workerName,
          status: 'Loading Started',
          loadedItems: [],
          startTime: new Date(),
          historyLogs: [
            {
              action: 'session_started',
              workerName,
              status: 'Success',
              message: `Loading session started by ${workerName}`,
              timestamp: new Date()
            }
          ],
          createdAt: new Date(),
          updatedAt: new Date()
        };
        mockLoadingSessions.push(session);
      }
      
      // Update global history log
      global.mockHistoryLogs = global.mockHistoryLogs || [];
      global.mockHistoryLogs.push({
        timestamp: new Date(),
        workerName,
        shipmentId: shipment.shipmentId,
        action: 'Loading Started',
        status: 'Success',
        message: `Worker ${workerName} started loading shipment ${shipment.shipmentId}.`
      });

      return res.json({ success: true, session, shipment: populateMockShipment(shipment) });
    }

    shipment = await Shipment.findById(shipmentId);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    shipment.status = 'Loading Started';
    await shipment.save();

    session = await LoadingSession.findOne({ shipment: shipmentId });
    if (!session) {
      session = new LoadingSession({
        shipment: shipmentId,
        worker: workerId,
        status: 'Loading Started',
        loadedItems: [],
        historyLogs: [
          {
            action: 'session_started',
            workerName,
            status: 'Success',
            message: `Loading session started by ${workerName}`
          }
        ]
      });
      await session.save();
    }

    res.json({ success: true, session, shipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify scanned code against the next expected box in loading sequence
export const verifyScan = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const { scannedCode } = req.body;
    const workerName = req.user?.name || 'James Smith';

    if (!scannedCode) {
      return res.status(400).json({ success: false, message: 'Scan barcode/QR code is required.' });
    }

    let shipment;
    let session;

    if (global.useMockDb) {
      shipment = mockShipments.find(s => s._id === shipmentId);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }
      session = mockLoadingSessions.find(s => s.shipment === shipmentId);
    } else {
      shipment = await Shipment.findById(shipmentId).populate('products.product');
      session = await LoadingSession.findOne({ shipment: shipmentId });
    }

    if (!session) {
      return res.status(400).json({ success: false, message: 'Active loading session not found. Please start loading first.' });
    }

    const packedItems = shipment.loadingPlan?.packedItems || [];
    const loadedCount = session.loadedItems.length;

    if (loadedCount >= packedItems.length) {
      return res.status(400).json({ success: false, message: 'All items for this shipment have already been loaded.' });
    }

    // Determine expected next box
    const expectedItem = packedItems[loadedCount];
    // Generate a temporary boxLabel if not saved
    const expectedBoxLabel = expectedItem.boxLabel || `${expectedItem.sku}-${loadedCount + 1}`;

    const normalizedScanned = scannedCode.trim().toUpperCase();
    const matchesSku = expectedItem.sku.toUpperCase() === normalizedScanned;
    const matchesBarcode = `BAR-${expectedItem.sku}`.toUpperCase() === normalizedScanned || expectedItem.sku.toUpperCase() === normalizedScanned.replace('BAR-', '');
    const matchesQrCode = `QR-${expectedItem.sku}`.toUpperCase() === normalizedScanned || expectedItem.sku.toUpperCase() === normalizedScanned.replace('QR-', '');
    const matchesLabel = expectedBoxLabel.toUpperCase() === normalizedScanned;

    const isMatch = matchesSku || matchesBarcode || matchesQrCode || matchesLabel;

    if (isMatch) {
      const logEntry = {
        action: 'scan_success',
        boxLabel: expectedBoxLabel,
        sku: expectedItem.sku,
        workerName,
        status: 'Success',
        message: `Successfully verified box ${expectedBoxLabel}`,
        timestamp: new Date()
      };
      session.historyLogs.push(logEntry);

      if (global.useMockDb) {
        global.mockHistoryLogs = global.mockHistoryLogs || [];
        global.mockHistoryLogs.push({
          timestamp: new Date(),
          workerName,
          shipmentId: shipment.shipmentId,
          action: 'Scan Validated',
          status: 'Success',
          message: `Worker ${workerName} scanned correct box ${expectedBoxLabel}.`
        });
      } else {
        await session.save();
      }

      return res.json({
        success: true,
        match: true,
        expectedItem: {
          ...expectedItem,
          boxLabel: expectedBoxLabel
        }
      });
    } else {
      // Scanned code is incorrect. Let's find what product they scanned, if possible
      let scannedProduct = null;
      if (global.useMockDb) {
        scannedProduct = mockProducts.find(p => p.sku.toUpperCase() === normalizedScanned || `BAR-${p.sku}`.toUpperCase() === normalizedScanned || `QR-${p.sku}`.toUpperCase() === normalizedScanned);
      } else {
        scannedProduct = await Product.findOne({
          $or: [
            { sku: normalizedScanned },
            { barcode: normalizedScanned },
            { qrCode: normalizedScanned }
          ]
        });
      }

      const logEntry = {
        action: 'scan_error',
        boxLabel: normalizedScanned,
        sku: scannedProduct ? scannedProduct.sku : 'UNKNOWN',
        workerName,
        status: 'Error',
        message: `Incorrect box scanned: expected ${expectedBoxLabel}, got ${normalizedScanned}`,
        timestamp: new Date()
      };
      session.historyLogs.push(logEntry);

      if (global.useMockDb) {
        global.mockHistoryLogs = global.mockHistoryLogs || [];
        global.mockHistoryLogs.push({
          timestamp: new Date(),
          workerName,
          shipmentId: shipment.shipmentId,
          action: 'Scan Rejected',
          status: 'Error',
          message: `Worker ${workerName} scanned incorrect box ${normalizedScanned} (expected ${expectedBoxLabel}).`
        });
      } else {
        await session.save();
      }

      return res.status(400).json({
        success: false,
        match: false,
        message: `Incorrect Box Scanned. Expected: ${expectedBoxLabel}`,
        expectedItem: {
          ...expectedItem,
          boxLabel: expectedBoxLabel
        },
        scannedItem: scannedProduct ? {
          productName: scannedProduct.productName,
          sku: scannedProduct.sku,
          dimensions: scannedProduct.dimensions,
          weight: scannedProduct.weight
        } : null
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Confirm box placement in truck and progress to next step
export const confirmPlacement = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const { boxLabel } = req.body;
    const workerName = req.user?.name || 'James Smith';

    let shipment;
    let session;

    if (global.useMockDb) {
      shipment = mockShipments.find(s => s._id === shipmentId);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }
      session = mockLoadingSessions.find(s => s.shipment === shipmentId);
    } else {
      shipment = await Shipment.findById(shipmentId);
      session = await LoadingSession.findOne({ shipment: shipmentId });
    }

    if (!session) {
      return res.status(400).json({ success: false, message: 'Active loading session not found.' });
    }

    const packedItems = shipment.loadingPlan?.packedItems || [];
    const loadedCount = session.loadedItems.length;

    if (loadedCount >= packedItems.length) {
      return res.status(400).json({ success: false, message: 'All items are already placed.' });
    }

    const expectedItem = packedItems[loadedCount];
    const expectedBoxLabel = expectedItem.boxLabel || `${expectedItem.sku}-${loadedCount + 1}`;

    // Verify boxLabel matches the expected next item
    if (boxLabel && boxLabel.toUpperCase() !== expectedBoxLabel.toUpperCase()) {
      return res.status(400).json({ success: false, message: `Orientation/Placement verification failed. Expected placement of: ${expectedBoxLabel}` });
    }

    // Add item to loaded list
    const loadedItem = {
      sku: expectedItem.sku,
      boxLabel: expectedBoxLabel,
      packedIndex: loadedCount,
      scannedAt: new Date()
    };
    session.loadedItems.push(loadedItem);

    // Add history log
    const logEntry = {
      action: 'placement_confirmed',
      boxLabel: expectedBoxLabel,
      sku: expectedItem.sku,
      workerName,
      status: 'Success',
      message: `Placed box ${expectedBoxLabel} at coordinate (${expectedItem.x}, ${expectedItem.y}, ${expectedItem.z})`,
      timestamp: new Date()
    };
    session.historyLogs.push(logEntry);

    // If fully loaded, auto-complete
    let isCompleted = session.loadedItems.length >= packedItems.length;
    if (isCompleted) {
      session.status = 'Loading Completed';
      session.endTime = new Date();
      shipment.status = 'Loading Completed';
      
      session.historyLogs.push({
        action: 'session_completed',
        workerName,
        status: 'Success',
        message: `Shipment loading completed successfully by ${workerName}`,
        timestamp: new Date()
      });
    }

    if (global.useMockDb) {
      shipment.updatedAt = new Date();
      session.updatedAt = new Date();

      global.mockHistoryLogs = global.mockHistoryLogs || [];
      global.mockHistoryLogs.push({
        timestamp: new Date(),
        workerName,
        shipmentId: shipment.shipmentId,
        action: isCompleted ? 'Loading Completed' : 'Box Placed',
        status: 'Success',
        message: isCompleted 
          ? `Worker ${workerName} finished loading shipment ${shipment.shipmentId}.`
          : `Worker ${workerName} placed box ${expectedBoxLabel} in truck.`
      });
    } else {
      await shipment.save();
      await session.save();
    }

    // Re-calculate session progress
    const updatedLoadedCount = session.loadedItems.length;
    const remainingCount = Math.max(0, packedItems.length - updatedLoadedCount);
    const percentage = packedItems.length > 0 ? Math.round((updatedLoadedCount / packedItems.length) * 100) : 0;
    const estimatedRemainingTime = remainingCount * 2;

    res.json({
      success: true,
      message: isCompleted ? 'Loading completed successfully!' : 'Placement confirmed. Move to the next box.',
      isCompleted,
      progress: {
        totalBoxes: packedItems.length,
        loadedBoxes: updatedLoadedCount,
        remainingBoxes: remainingCount,
        percentage,
        estimatedRemainingTime,
        status: shipment.status
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Find box warehouse location details
export const findBoxLocation = async (req, res) => {
  try {
    const { sku } = req.query;
    if (!sku) {
      return res.status(400).json({ success: false, message: 'SKU is required' });
    }

    let product;
    if (global.useMockDb) {
      product = mockProducts.find(p => p.sku.toUpperCase() === sku.toUpperCase());
    } else {
      product = await Product.findOne({ sku: sku.toUpperCase() });
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      product: {
        productName: product.productName,
        sku: product.sku,
        barcode: product.barcode,
        qrCode: product.qrCode,
        warehouseLocation: product.warehouseLocation || { zone: 'Zone A', rack: 'Rack 1', shelf: 'Shelf 1' },
        inventoryQuantity: product.inventoryQuantity,
        image: product.image
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get master logs history for managers and workers
export const getHistoryLogs = async (req, res) => {
  try {
    if (global.useMockDb) {
      const logs = global.mockHistoryLogs || [];
      // Sort desc
      const sortedLogs = [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return res.json({ success: true, logs: sortedLogs });
    }

    // In MongoDB: query all sessions and extract their historyLogs
    const sessions = await LoadingSession.find().populate('shipment', 'shipmentId');
    const logs = [];

    for (const session of sessions) {
      for (const log of session.historyLogs) {
        logs.push({
          timestamp: log.timestamp,
          workerName: log.workerName,
          shipmentId: session.shipment?.shipmentId || 'UNKNOWN',
          action: log.action === 'scan_success' ? 'Scan Validated' : log.action === 'scan_error' ? 'Scan Rejected' : log.action === 'placement_confirmed' ? 'Box Placed' : log.action === 'session_started' ? 'Loading Started' : 'Loading Completed',
          status: log.status,
          message: log.message
        });
      }
    }

    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

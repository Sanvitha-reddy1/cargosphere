import Shipment from '../models/Shipment.js';
import Product from '../models/Product.js';
import Truck from '../models/Truck.js';
import { mockShipments, mockProducts, mockTrucks } from '../utils/mockDb.js';

// Helper to populate mock shipments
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

// Get all shipments with filters
export const getShipments = async (req, res) => {
  try {
    const { status, search } = req.query;

    if (global.useMockDb) {
      let filtered = [...mockShipments];

      if (status && status !== 'All') {
        filtered = filtered.filter(s => s.status === status);
      }

      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(s => 
          s.shipmentId.toLowerCase().includes(searchLower) ||
          s.destination.toLowerCase().includes(searchLower) ||
          s.customerName.toLowerCase().includes(searchLower)
        );
      }

      const populated = filtered.map(s => populateMockShipment(s));
      populated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      return res.json({ success: true, shipments: populated });
    }

    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { shipmentId: { $regex: search, $options: 'i' } },
        { destination: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } }
      ];
    }

    const shipments = await Shipment.find(query)
      .populate('truck')
      .populate('products.product')
      .sort({ createdAt: -1 });

    res.json({ success: true, shipments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get shipment by ID
export const getShipmentById = async (req, res) => {
  try {
    if (global.useMockDb) {
      const shipment = mockShipments.find(s => s._id === req.params.id);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }
      return res.json({ success: true, shipment: populateMockShipment(shipment) });
    }

    const shipment = await Shipment.findById(req.params.id)
      .populate('truck')
      .populate('products.product');

    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    res.json({ success: true, shipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create a new shipment
export const createShipment = async (req, res) => {
  try {
    const {
      destination,
      customerName,
      deliveryAddress,
      deliveryPriority,
      expectedDeliveryDate,
      truckId,
      driverName,
      notes,
      products
    } = req.body;

    if (global.useMockDb) {
      if (!truckId) {
        return res.status(400).json({ success: false, message: 'No truck selected.' });
      }
      if (!products || products.length === 0) {
        return res.status(400).json({ success: false, message: 'No products selected.' });
      }

      const truckObj = mockTrucks.find(t => t._id === truckId);
      if (!truckObj) {
        return res.status(404).json({ success: false, message: 'Selected truck not found.' });
      }

      let totalWeight = 0;
      let totalVolume = 0;
      const shipmentProducts = [];

      for (const item of products) {
        const prodObj = mockProducts.find(p => p._id === item.productId);
        if (!prodObj) {
          return res.status(404).json({ success: false, message: `Product ID ${item.productId} not found.` });
        }

        if (prodObj.inventoryQuantity < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Requested quantity for "${prodObj.productName}" exceeds available inventory (${prodObj.inventoryQuantity} left).`
          });
        }

        const weight = prodObj.weight * item.quantity;
        const volume = (prodObj.dimensions.length * prodObj.dimensions.width * prodObj.dimensions.height) * item.quantity;

        totalWeight += weight;
        totalVolume += volume;

        shipmentProducts.push({
          _id: `item-${Math.random().toString(36).substr(2, 5)}`,
          product: prodObj._id,
          quantity: item.quantity
        });
      }

      if (totalWeight > truckObj.capacity) {
        return res.status(400).json({
          success: false,
          message: `Total cargo weight (${totalWeight.toFixed(2)}kg) exceeds truck weight capacity (${truckObj.capacity}kg).`
        });
      }

      const truckVolume = truckObj.interiorDimensions.length * truckObj.interiorDimensions.width * truckObj.interiorDimensions.height;
      if (totalVolume > truckVolume) {
        return res.status(400).json({
          success: false,
          message: `Total cargo volume (${totalVolume.toFixed(2)}m³) exceeds truck volume capacity (${truckVolume.toFixed(2)}m³).`
        });
      }

      const count = mockShipments.length;
      const shipmentId = `SH-${1000 + count + 1}`;

      const newShipment = {
        _id: `shp-${Math.random().toString(36).substr(2, 9)}`,
        shipmentId,
        destination,
        customerName,
        deliveryAddress,
        deliveryPriority: deliveryPriority || 'Medium',
        expectedDeliveryDate: new Date(expectedDeliveryDate),
        truck: truckObj._id,
        driverName: driverName || truckObj.driverName,
        notes,
        products: shipmentProducts,
        status: 'Pending',
        loadingPlan: {
          truckUtilization: 0,
          spaceUtilization: 0,
          unusedSpace: 0,
          totalWeight: 0,
          remainingCapacity: 0,
          estimatedLoadingTime: 0,
          estimatedUnloadingTime: 0,
          suggestedSequence: [],
          warnings: [],
          packedItems: []
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      for (const item of products) {
        const prodObj = mockProducts.find(p => p._id === item.productId);
        if (prodObj) {
          prodObj.inventoryQuantity -= item.quantity;
        }
      }

      mockShipments.push(newShipment);
      return res.status(201).json({ success: true, shipment: populateMockShipment(newShipment) });
    }

    // Validation checks
    if (!truckId) {
      return res.status(400).json({ success: false, message: 'No truck selected.' });
    }
    if (!products || products.length === 0) {
      return res.status(400).json({ success: false, message: 'No products selected.' });
    }

    // Verify truck
    const truck = await Truck.findById(truckId);
    if (!truck) {
      return res.status(404).json({ success: false, message: 'Selected truck not found.' });
    }

    let totalWeight = 0;
    let totalVolume = 0;
    const shipmentProducts = [];

    // Verify products and quantities
    for (const item of products) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ID ${item.productId} not found.` });
      }

      if (product.inventoryQuantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Requested quantity for "${product.productName}" exceeds available inventory (${product.inventoryQuantity} left).`
        });
      }

      const weight = product.weight * item.quantity;
      const volume = (product.dimensions.length * product.dimensions.width * product.dimensions.height) * item.quantity;

      totalWeight += weight;
      totalVolume += volume;

      shipmentProducts.push({
        product: product._id,
        quantity: item.quantity
      });
    }

    // Capacity checks
    if (totalWeight > truck.capacity) {
      return res.status(400).json({
        success: false,
        message: `Total cargo weight (${totalWeight.toFixed(2)}kg) exceeds truck weight capacity (${truck.capacity}kg).`
      });
    }

    const truckVolume = truck.interiorDimensions.length * truck.interiorDimensions.width * truck.interiorDimensions.height;
    if (totalVolume > truckVolume) {
      return res.status(400).json({
        success: false,
        message: `Total cargo volume (${totalVolume.toFixed(2)}m³) exceeds truck volume capacity (${truckVolume.toFixed(2)}m³).`
      });
    }

    // Auto-generate Shipment ID
    const count = await Shipment.countDocuments();
    const shipmentId = `SH-${1000 + count + 1}`;

    const shipment = new Shipment({
      shipmentId,
      destination,
      customerName,
      deliveryAddress,
      deliveryPriority: deliveryPriority || 'Medium',
      expectedDeliveryDate,
      truck: truck._id,
      driverName: driverName || truck.driverName,
      notes,
      products: shipmentProducts,
      status: 'Pending'
    });

    await shipment.save();

    // Deduct inventory
    for (const item of products) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { inventoryQuantity: -item.quantity }
      });
    }

    const populatedShipment = await Shipment.findById(shipment._id)
      .populate('truck')
      .populate('products.product');

    res.status(201).json({ success: true, shipment: populatedShipment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update shipment
export const updateShipment = async (req, res) => {
  try {
    const { status, driverName, notes } = req.body;

    if (global.useMockDb) {
      const shipment = mockShipments.find(s => s._id === req.params.id);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }

      if (status) shipment.status = status;
      if (driverName) shipment.driverName = driverName;
      if (notes !== undefined) shipment.notes = notes;
      shipment.updatedAt = new Date();

      return res.json({ success: true, shipment: populateMockShipment(shipment) });
    }

    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    if (status) shipment.status = status;
    if (driverName) shipment.driverName = driverName;
    if (notes !== undefined) shipment.notes = notes;

    await shipment.save();

    const populatedShipment = await Shipment.findById(shipment._id)
      .populate('truck')
      .populate('products.product');

    res.json({ success: true, shipment: populatedShipment });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Delete shipment
export const deleteShipment = async (req, res) => {
  try {
    if (global.useMockDb) {
      const idx = mockShipments.findIndex(s => s._id === req.params.id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }

      const shipment = mockShipments[idx];
      if (shipment.status !== 'Completed' && shipment.status !== 'Cancelled') {
        for (const item of shipment.products) {
          const prodObj = mockProducts.find(p => p._id === item.product);
          if (prodObj) {
            prodObj.inventoryQuantity += item.quantity;
          }
        }
      }

      mockShipments.splice(idx, 1);
      return res.json({ success: true, message: 'Shipment deleted successfully' });
    }

    const shipment = await Shipment.findById(req.params.id);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    // Return products back to inventory if shipment is deleted and wasn't completed/cancelled
    if (shipment.status !== 'Completed' && shipment.status !== 'Cancelled') {
      for (const item of shipment.products) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { inventoryQuantity: item.quantity }
        });
      }
    }

    await Shipment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Shipment deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Generate loading plan (3D Bin Packing simulation)
export const generateLoadingPlan = async (req, res) => {
  try {
    if (global.useMockDb) {
      const shipment = mockShipments.find(s => s._id === req.params.id);
      if (!shipment) {
        return res.status(404).json({ success: false, message: 'Shipment not found' });
      }

      const truck = mockTrucks.find(t => t._id === shipment.truck);
      const products = shipment.products.map(p => {
        const prodObj = mockProducts.find(prd => prd._id === p.product);
        return {
          product: prodObj,
          quantity: p.quantity
        };
      });

      if (!truck) {
        return res.status(400).json({ success: false, message: 'No truck assigned to this shipment' });
      }

      const itemsToPack = [];
      let itemCounter = 1;

      for (const item of products) {
        const prod = item.product;
        if (!prod) continue;
        for (let i = 0; i < item.quantity; i++) {
          itemsToPack.push({
            productId: prod._id.toString(),
            productName: prod.productName,
            sku: prod.sku,
            length: prod.dimensions.length,
            width: prod.dimensions.width,
            height: prod.dimensions.height,
            weight: prod.weight,
            fragile: prod.fragile,
            priority: prod.priority,
            stackable: prod.stackable,
            rotatable: prod.rotatable,
            maxStackCount: prod.maxStackCount,
            boxLabel: `${prod.sku}-${itemCounter++}`
          });
        }
      }

      if (itemsToPack.length === 0) {
        return res.status(400).json({ success: false, message: 'No products available for loading.' });
      }

      const truckDims = {
        width: truck.interiorDimensions.width,
        length: truck.interiorDimensions.length,
        height: truck.interiorDimensions.height,
        capacity: truck.capacity
      };

      const packed = [];
      const unpacked = [];
      const warnings = [];

      const sortedItems = [...itemsToPack].sort((a, b) => {
        if (a.weight !== b.weight) return b.weight - a.weight;
        if (a.stackable !== b.stackable) return a.stackable ? -1 : 1;
        if (a.fragile !== b.fragile) return a.fragile ? 1 : -1;
        const volA = a.length * a.width * a.height;
        const volB = b.length * b.width * b.height;
        return volB - volA;
      });

      const checkOverlap = (x1, y1, z1, w1, l1, h1, x2, y2, z2, w2, l2, h2) => {
        return !(
          x1 + w1 <= x2 ||
          x2 + w2 <= x1 ||
          y1 + l1 <= y2 ||
          y2 + l2 <= y1 ||
          z1 + h1 <= z2 ||
          z2 + h2 <= z1
        );
      };

      const isPositionValid = (x, y, z, w, l, h, currentItem) => {
        if (x + w > truckDims.width + 0.01) return false;
        if (y + l > truckDims.length + 0.01) return false;
        if (z + h > truckDims.height + 0.01) return false;

        for (const p of packed) {
          if (checkOverlap(x, y, z, w, l, h, p.x, p.y, p.z, p.length, p.width, p.height)) {
            return false;
          }
        }

        if (z > 0) {
          let supported = false;
          let supportCount = 0;
          for (const p of packed) {
            const isBelow = (
              x < p.x + p.length && x + w > p.x &&
              y < p.y + p.width && y + l > p.y &&
              Math.abs((p.z + p.height) - z) < 0.02
            );
            if (isBelow) {
              if (p.fragile) {
                warnings.push(`Warning: Avoid stacking items above fragile container ${p.boxLabel}.`);
                return false;
              }
              if (!p.stackable) {
                return false;
              }
              if (p.weight < currentItem.weight) {
                warnings.push(`Stacking Warning: Heavier item ${currentItem.boxLabel} (${currentItem.weight}kg) stacked on top of lighter item ${p.boxLabel} (${p.weight}kg).`);
              }
              supportCount++;
              supported = true;
            }
          }
          if (!supported) return false;
        }

        return true;
      };

      for (const item of sortedItems) {
        let placed = false;
        const candidates = [{ x: 0, y: 0, z: 0 }];

        for (const p of packed) {
          candidates.push({ x: p.x + p.length, y: p.y, z: p.z });
          candidates.push({ x: p.x, y: p.y + p.width, z: p.z });
          candidates.push({ x: p.x, y: p.y, z: p.z + p.height });
        }

        candidates.sort((a, b) => {
          if (Math.abs(a.z - b.z) > 0.01) return a.z - b.z;
          if (Math.abs(a.y - b.y) > 0.01) return a.y - b.y;
          return a.x - b.x;
        });

        for (const pos of candidates) {
          if (isPositionValid(pos.x, pos.y, pos.z, item.length, item.width, item.height, item)) {
            packed.push({
              ...item,
              x: pos.x,
              y: pos.y,
              z: pos.z
            });
            placed = true;
            break;
          }

          if (item.rotatable) {
            if (isPositionValid(pos.x, pos.y, pos.z, item.width, item.length, item.height, item)) {
              packed.push({
                ...item,
                length: item.width,
                width: item.length,
                x: pos.x,
                y: pos.y,
                z: pos.z
              });
              placed = true;
              break;
            }
          }
        }

        if (!placed) {
          unpacked.push(item);
        }
      }

      const totalWeight = packed.reduce((sum, item) => sum + item.weight, 0);
      const loadedVolume = packed.reduce((sum, item) => sum + (item.length * item.width * item.height), 0);
      const truckVolume = truckDims.width * truckDims.length * truckDims.height;
      
      const spaceUtilization = Math.round((loadedVolume / truckVolume) * 100);
      const weightUtilization = Math.round((totalWeight / truckDims.capacity) * 100);
      const unusedSpace = Math.max(0, truckVolume - loadedVolume);
      const remainingCapacity = Math.max(0, truckDims.capacity - totalWeight);

      const suggestedSequence = [];
      if (packed.length > 0) {
        const sequencedItems = [...packed].sort((a, b) => {
          if (Math.abs(a.z - b.z) > 0.05) return a.z - b.z;
          if (Math.abs(a.y - b.y) > 0.05) return a.y - b.y;
          return a.x - b.x;
        });

        const stepSize = Math.ceil(sequencedItems.length / 3);
        for (let i = 0; i < 3; i++) {
          const stepItems = sequencedItems.slice(i * stepSize, (i + 1) * stepSize);
          if (stepItems.length > 0) {
            suggestedSequence.push({
              step: i + 1,
              action: i === 0 ? 'Load Base Heavy Cargo' : i === 1 ? 'Stack Mid-Tier Medium Priority' : 'Load Top / Fragile Parcels',
              packages: stepItems.map(item => item.boxLabel)
            });
          }
        }
      }

      const estLoadTime = packed.reduce((sum, item) => sum + (item.fragile || item.weight > 50 ? 3 : 1.5), 0);
      const estUnloadTime = Math.round(estLoadTime * 0.7);

      if (unpacked.length > 0) {
        warnings.push(`Capacity Limit: ${unpacked.length} items could not be packed due to spatial limits.`);
      }
      if (totalWeight > truckDims.capacity) {
        warnings.push(`Warning: Overweight risk - total weight is ${totalWeight}kg.`);
      }

      shipment.loadingPlan = {
        truckUtilization: weightUtilization,
        spaceUtilization,
        unusedSpace: parseFloat(unusedSpace.toFixed(2)),
        totalWeight,
        remainingCapacity,
        estimatedLoadingTime: estLoadTime,
        estimatedUnloadingTime: estUnloadTime,
        suggestedSequence,
        warnings,
        packedItems: packed.map(item => ({
          productId: item.productId,
          productName: item.productName,
          sku: item.sku,
          length: item.length,
          width: item.width,
          height: item.height,
          weight: item.weight,
          fragile: item.fragile,
          priority: item.priority,
          x: item.x,
          y: item.y,
          z: item.z
        }))
      };

      shipment.status = 'Loading Plan Generated';
      shipment.updatedAt = new Date();

      return res.json({ success: true, shipment: populateMockShipment(shipment) });
    }

    const shipment = await Shipment.findById(req.params.id)
      .populate('truck')
      .populate('products.product');

    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    const truck = shipment.truck;
    const products = shipment.products;

    if (!truck) {
      return res.status(400).json({ success: false, message: 'No truck assigned to this shipment' });
    }

    // Flatten products into individual items for the 3D Bin Packing simulation
    const itemsToPack = [];
    let itemCounter = 1;

    for (const item of products) {
      const prod = item.product;
      if (!prod) continue;
      for (let i = 0; i < item.quantity; i++) {
        itemsToPack.push({
          productId: prod._id.toString(),
          productName: prod.productName,
          sku: prod.sku,
          length: prod.dimensions?.length || 0,
          width: prod.dimensions?.width || 0,
          height: prod.dimensions?.height || 0,
          weight: prod.weight || 0,
          fragile: prod.fragile || false,
          priority: prod.priority || 'Medium',
          stackable: prod.stackable || false,
          rotatable: prod.rotatable || false,
          maxStackCount: prod.maxStackCount || 999,
          boxLabel: `${prod.sku}-${itemCounter++}`
        });
      }
    }

    if (itemsToPack.length === 0) {
      return res.status(400).json({ success: false, message: 'No products available for loading.' });
    }

    // Run custom 3D packing heuristic
    const truckDims = {
      width: truck.interiorDimensions.width,
      length: truck.interiorDimensions.length,
      height: truck.interiorDimensions.height,
      capacity: truck.capacity
    };

    const packed = [];
    const unpacked = [];
    const warnings = [];

    // Sort: Heavy items first, stackable items first, fragile last, volume desc
    const sortedItems = [...itemsToPack].sort((a, b) => {
      if (a.weight !== b.weight) return b.weight - a.weight;
      if (a.stackable !== b.stackable) return a.stackable ? -1 : 1;
      if (a.fragile !== b.fragile) return a.fragile ? 1 : -1;
      const volA = a.length * a.width * a.height;
      const volB = b.length * b.width * b.height;
      return volB - volA;
    });

    const checkOverlap = (x1, y1, z1, w1, l1, h1, x2, y2, z2, w2, l2, h2) => {
      return !(
        x1 + w1 <= x2 ||
        x2 + w2 <= x1 ||
        y1 + l1 <= y2 ||
        y2 + l2 <= y1 ||
        z1 + h1 <= z2 ||
        z2 + h2 <= z1
      );
    };

    const isPositionValid = (x, y, z, w, l, h, currentItem) => {
      // Boundaries
      if (x + w > truckDims.width + 0.01) return false;
      if (y + l > truckDims.length + 0.01) return false;
      if (z + h > truckDims.height + 0.01) return false;

      // Overlaps
      for (const p of packed) {
        if (checkOverlap(x, y, z, w, l, h, p.x, p.y, p.z, p.length, p.width, p.height)) {
          return false;
        }
      }

      // Stacking checks
      if (z > 0) {
        let supported = false;
        let supportCount = 0;
        for (const p of packed) {
          const isBelow = (
            x < p.x + p.length && x + w > p.x &&
            y < p.y + p.width && y + l > p.y &&
            Math.abs((p.z + p.height) - z) < 0.02
          );
          if (isBelow) {
            if (p.fragile) {
              warnings.push(`Warning: Avoid stacking items above fragile container ${p.boxLabel}.`);
              return false;
            }
            if (!p.stackable) {
              return false;
            }
            // Check max weight stacking
            if (p.weight < currentItem.weight) {
              warnings.push(`Stacking Warning: Heavier item ${currentItem.boxLabel} (${currentItem.weight}kg) stacked on top of lighter item ${p.boxLabel} (${p.weight}kg).`);
            }
            supportCount++;
            supported = true;
          }
        }
        if (!supported) return false;
      }

      return true;
    };

    // Packing Loop
    for (const item of sortedItems) {
      let placed = false;
      const candidates = [{ x: 0, y: 0, z: 0 }];

      for (const p of packed) {
        candidates.push({ x: p.x + p.length, y: p.y, z: p.z });
        candidates.push({ x: p.x, y: p.y + p.width, z: p.z });
        candidates.push({ x: p.x, y: p.y, z: p.z + p.height });
      }

      candidates.sort((a, b) => {
        if (Math.abs(a.z - b.z) > 0.01) return a.z - b.z;
        if (Math.abs(a.y - b.y) > 0.01) return a.y - b.y;
        return a.x - b.x;
      });

      for (const pos of candidates) {
        // Try original dimensions
        if (isPositionValid(pos.x, pos.y, pos.z, item.length, item.width, item.height, item)) {
          packed.push({
            ...item,
            x: pos.x,
            y: pos.y,
            z: pos.z
          });
          placed = true;
          break;
        }

        // Try rotatable orientation
        if (item.rotatable) {
          if (isPositionValid(pos.x, pos.y, pos.z, item.width, item.length, item.height, item)) {
            packed.push({
              ...item,
              length: item.width,
              width: item.length,
              x: pos.x,
              y: pos.y,
              z: pos.z
            });
            placed = true;
            break;
          }
        }
      }

      if (!placed) {
        unpacked.push(item);
      }
    }

    // Calculations
    const totalWeight = packed.reduce((sum, item) => sum + item.weight, 0);
    const loadedVolume = packed.reduce((sum, item) => sum + (item.length * item.width * item.height), 0);
    const truckVolume = truckDims.width * truckDims.length * truckDims.height;
    
    const spaceUtilization = Math.round((loadedVolume / truckVolume) * 100);
    const weightUtilization = Math.round((totalWeight / truckDims.capacity) * 100);
    const unusedSpace = Math.max(0, truckVolume - loadedVolume);
    const remainingCapacity = Math.max(0, truckDims.capacity - totalWeight);

    // Dynamic Loading Sequence steps
    const suggestedSequence = [];
    if (packed.length > 0) {
      // Sort packed items by loading sequence: Back-to-front (Y), bottom-to-top (Z)
      const sequencedItems = [...packed].sort((a, b) => {
        if (Math.abs(a.z - b.z) > 0.05) return a.z - b.z; // bottom items first
        if (Math.abs(a.y - b.y) > 0.05) return a.y - b.y; // back of truck first
        return a.x - b.x;
      });

      // Split into 3 steps
      const stepSize = Math.ceil(sequencedItems.length / 3);
      for (let i = 0; i < 3; i++) {
        const stepItems = sequencedItems.slice(i * stepSize, (i + 1) * stepSize);
        if (stepItems.length > 0) {
          suggestedSequence.push({
            step: i + 1,
            action: i === 0 ? 'Load Base Heavy Cargo' : i === 1 ? 'Stack Mid-Tier Medium Priority' : 'Load Top / Fragile Parcels',
            packages: stepItems.map(item => item.boxLabel)
          });
        }
      }
    }

    // Loading time estimate: 3 mins for fragile/heavy, 1.5 mins for normal
    const estLoadTime = packed.reduce((sum, item) => sum + (item.fragile || item.weight > 50 ? 3 : 1.5), 0);
    const estUnloadTime = Math.round(estLoadTime * 0.7);

    // Stacking Warnings
    if (unpacked.length > 0) {
      warnings.push(`Capacity Limit: ${unpacked.length} items could not be packed due to spatial limits.`);
    }
    if (totalWeight > truckDims.capacity) {
      warnings.push(`Warning: Overweight risk - total weight is ${totalWeight}kg.`);
    }

    shipment.loadingPlan = {
      truckUtilization: weightUtilization,
      spaceUtilization,
      unusedSpace: parseFloat(unusedSpace.toFixed(2)),
      totalWeight,
      remainingCapacity,
      estimatedLoadingTime: estLoadTime,
      estimatedUnloadingTime: estUnloadTime,
      suggestedSequence,
      warnings,
      packedItems: packed.map(item => ({
        productId: item.productId,
        productName: item.productName,
        sku: item.sku,
        length: item.length,
        width: item.width,
        height: item.height,
        weight: item.weight,
        fragile: item.fragile,
        priority: item.priority,
        x: item.x,
        y: item.y,
        z: item.z
      }))
    };

    shipment.status = 'Loading Plan Generated';
    await shipment.save();

    res.json({ success: true, shipment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

import Truck from '../models/Truck.js';
import { mockTrucks } from '../utils/mockDb.js';

// Helper to generate a random ID for mock operations
const generateMockId = () => 'trk-' + Math.random().toString(36).substring(2, 9);

// @desc    Get all trucks
// @route   GET /api/trucks
// @access  Private
export const getTrucks = async (req, res) => {
  try {
    const { search, status, type, sortBy, sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    if (global.useMockDb) {
      // Mock Filtering
      let filtered = [...mockTrucks];

      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(
          t =>
            t.truckNumber.toLowerCase().includes(searchLower) ||
            t.truckName.toLowerCase().includes(searchLower) ||
            t.driverName.toLowerCase().includes(searchLower) ||
            t.licenseNumber.toLowerCase().includes(searchLower)
        );
      }

      if (status) {
        filtered = filtered.filter(t => t.status === status);
      }

      if (type) {
        filtered = filtered.filter(t => t.truckType.toLowerCase() === type.toLowerCase());
      }

      // Mock Sorting
      const sortField = sortBy || 'createdAt';
      filtered.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        
        // Handle dates
        if (valA instanceof Date) valA = valA.getTime();
        if (valB instanceof Date) valB = valB.getTime();

        if (typeof valA === 'string') {
          return sortOrder === 'asc' 
            ? valA.localeCompare(valB) 
            : valB.localeCompare(valA);
        }

        return sortOrder === 'asc' ? valA - valB : valB - valA;
      });

      const total = filtered.length;
      const paginated = filtered.slice(skip, skip + limitNum);

      return res.status(200).json({
        success: true,
        data: paginated,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum)
        }
      });
    }

    // MongoDB Mode
    const query = {};

    if (search) {
      query.$or = [
        { truckNumber: { $regex: search, $options: 'i' } },
        { truckName: { $regex: search, $options: 'i' } },
        { driverName: { $regex: search, $options: 'i' } },
        { licenseNumber: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      query.status = status;
    }

    if (type) {
      query.truckType = { $regex: `^${type}$`, $options: 'i' };
    }

    const sort = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }

    const total = await Truck.countDocuments(query);
    const trucks = await Truck.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: trucks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Get trucks error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching trucks' });
  }
};

// @desc    Get single truck
// @route   GET /api/trucks/:id
// @access  Private
export const getTruckById = async (req, res) => {
  const { id } = req.params;

  try {
    if (global.useMockDb) {
      const truck = mockTrucks.find(t => t._id === id);
      if (!truck) {
        return res.status(404).json({ success: false, message: 'Truck not found in mock store' });
      }
      return res.status(200).json({ success: true, data: truck });
    }

    const truck = await Truck.findById(id);
    if (!truck) {
      return res.status(404).json({ success: false, message: 'Truck not found' });
    }

    res.status(200).json({ success: true, data: truck });
  } catch (error) {
    console.error('Get truck error:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching truck details' });
  }
};

// @desc    Create a truck
// @route   POST /api/trucks
// @access  Private (Manager only)
export const createTruck = async (req, res) => {
  const {
    truckName,
    truckNumber,
    truckType,
    capacity,
    interiorDimensions,
    exteriorDimensions,
    maximumWeight,
    driverName,
    licenseNumber,
    status
  } = req.body;

  // 1. Validation: Capacity cannot exceed Maximum Weight
  if (parseFloat(capacity) > parseFloat(maximumWeight)) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Capacity (kg) cannot exceed Maximum Weight (kg)'
    });
  }

  // 2. Validation: Dimensions must be positive numbers
  const intL = parseFloat(interiorDimensions?.length);
  const intW = parseFloat(interiorDimensions?.width);
  const intH = parseFloat(interiorDimensions?.height);
  const extL = parseFloat(exteriorDimensions?.length);
  const extW = parseFloat(exteriorDimensions?.width);
  const extH = parseFloat(exteriorDimensions?.height);

  if (intL <= 0 || intW <= 0 || intH <= 0 || extL <= 0 || extW <= 0 || extH <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: All dimensions must be positive values greater than zero'
    });
  }

  try {
    const formattedTruckNum = truckNumber.trim().toUpperCase();

    if (global.useMockDb) {
      // Unique truck number validation
      const exists = mockTrucks.some(t => t.truckNumber === formattedTruckNum);
      if (exists) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: Truck Number '${formattedTruckNum}' already exists`
        });
      }

      const newTruck = {
        _id: generateMockId(),
        truckName,
        truckNumber: formattedTruckNum,
        truckType,
        capacity: parseFloat(capacity),
        interiorDimensions: { length: intL, width: intW, height: intH },
        exteriorDimensions: { length: extL, width: extW, height: extH },
        maximumWeight: parseFloat(maximumWeight),
        driverName,
        licenseNumber,
        status: status || 'Available',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTrucks.push(newTruck);
      return res.status(201).json({ success: true, data: newTruck });
    }

    // MongoDB Mode
    const exists = await Truck.findOne({ truckNumber: formattedTruckNum });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: `Validation Error: Truck Number '${formattedTruckNum}' already exists`
      });
    }

    const truck = await Truck.create({
      truckName,
      truckNumber: formattedTruckNum,
      truckType,
      capacity,
      interiorDimensions,
      exteriorDimensions,
      maximumWeight,
      driverName,
      licenseNumber,
      status
    });

    res.status(201).json({ success: true, data: truck });
  } catch (error) {
    console.error('Create truck error:', error.message);
    res.status(500).json({ success: false, message: 'Server error creating truck' });
  }
};

// @desc    Update a truck
// @route   PUT /api/trucks/:id
// @access  Private (Manager only)
export const updateTruck = async (req, res) => {
  const { id } = req.params;
  const {
    truckName,
    truckNumber,
    truckType,
    capacity,
    interiorDimensions,
    exteriorDimensions,
    maximumWeight,
    driverName,
    licenseNumber,
    status
  } = req.body;

  // 1. Validation: Capacity cannot exceed Maximum Weight
  if (capacity && maximumWeight && parseFloat(capacity) > parseFloat(maximumWeight)) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error: Capacity (kg) cannot exceed Maximum Weight (kg)'
    });
  }

  // 2. Validation: Dimensions must be positive numbers
  if (interiorDimensions || exteriorDimensions) {
    const intL = parseFloat(interiorDimensions?.length);
    const intW = parseFloat(interiorDimensions?.width);
    const intH = parseFloat(interiorDimensions?.height);
    const extL = parseFloat(exteriorDimensions?.length);
    const extW = parseFloat(exteriorDimensions?.width);
    const extH = parseFloat(exteriorDimensions?.height);

    if (
      (interiorDimensions && (intL <= 0 || intW <= 0 || intH <= 0)) ||
      (exteriorDimensions && (extL <= 0 || extW <= 0 || extH <= 0))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Validation Error: Dimensions must be positive values greater than zero'
      });
    }
  }

  try {
    const formattedTruckNum = truckNumber?.trim().toUpperCase();

    if (global.useMockDb) {
      const truckIndex = mockTrucks.findIndex(t => t._id === id);
      if (truckIndex === -1) {
        return res.status(404).json({ success: false, message: 'Truck not found in mock store' });
      }

      // Check unique number if changing
      if (formattedTruckNum && formattedTruckNum !== mockTrucks[truckIndex].truckNumber) {
        const exists = mockTrucks.some(t => t.truckNumber === formattedTruckNum);
        if (exists) {
          return res.status(400).json({
            success: false,
            message: `Validation Error: Truck Number '${formattedTruckNum}' already exists`
          });
        }
      }

      // Merge data
      const updated = {
        ...mockTrucks[truckIndex],
        truckName: truckName || mockTrucks[truckIndex].truckName,
        truckNumber: formattedTruckNum || mockTrucks[truckIndex].truckNumber,
        truckType: truckType || mockTrucks[truckIndex].truckType,
        capacity: capacity ? parseFloat(capacity) : mockTrucks[truckIndex].capacity,
        interiorDimensions: interiorDimensions
          ? {
              length: parseFloat(interiorDimensions.length),
              width: parseFloat(interiorDimensions.width),
              height: parseFloat(interiorDimensions.height)
            }
          : mockTrucks[truckIndex].interiorDimensions,
        exteriorDimensions: exteriorDimensions
          ? {
              length: parseFloat(exteriorDimensions.length),
              width: parseFloat(exteriorDimensions.width),
              height: parseFloat(exteriorDimensions.height)
            }
          : mockTrucks[truckIndex].exteriorDimensions,
        maximumWeight: maximumWeight ? parseFloat(maximumWeight) : mockTrucks[truckIndex].maximumWeight,
        driverName: driverName || mockTrucks[truckIndex].driverName,
        licenseNumber: licenseNumber || mockTrucks[truckIndex].licenseNumber,
        status: status || mockTrucks[truckIndex].status,
        updatedAt: new Date()
      };

      mockTrucks[truckIndex] = updated;
      return res.status(200).json({ success: true, data: updated });
    }

    // MongoDB Mode
    const truck = await Truck.findById(id);
    if (!truck) {
      return res.status(404).json({ success: false, message: 'Truck not found' });
    }

    if (formattedTruckNum && formattedTruckNum !== truck.truckNumber) {
      const exists = await Truck.findOne({ truckNumber: formattedTruckNum });
      if (exists) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: Truck Number '${formattedTruckNum}' already exists`
        });
      }
    }

    // Apply updates
    truck.truckName = truckName || truck.truckName;
    truck.truckNumber = formattedTruckNum || truck.truckNumber;
    truck.truckType = truckType || truck.truckType;
    truck.capacity = capacity || truck.capacity;
    truck.interiorDimensions = interiorDimensions || truck.interiorDimensions;
    truck.exteriorDimensions = exteriorDimensions || truck.exteriorDimensions;
    truck.maximumWeight = maximumWeight || truck.maximumWeight;
    truck.driverName = driverName || truck.driverName;
    truck.licenseNumber = licenseNumber || truck.licenseNumber;
    truck.status = status || truck.status;

    await truck.save();
    res.status(200).json({ success: true, data: truck });
  } catch (error) {
    console.error('Update truck error:', error.message);
    res.status(500).json({ success: false, message: 'Server error updating truck' });
  }
};

// @desc    Delete a truck
// @route   DELETE /api/trucks/:id
// @access  Private (Manager only)
export const deleteTruck = async (req, res) => {
  const { id } = req.params;

  try {
    if (global.useMockDb) {
      const truckIndex = mockTrucks.findIndex(t => t._id === id);
      if (truckIndex === -1) {
        return res.status(404).json({ success: false, message: 'Truck not found in mock store' });
      }
      mockTrucks.splice(truckIndex, 1);
      return res.status(200).json({ success: true, message: 'Truck deleted successfully from mock store' });
    }

    const truck = await Truck.findById(id);
    if (!truck) {
      return res.status(404).json({ success: false, message: 'Truck not found' });
    }

    await truck.deleteOne();
    res.status(200).json({ success: true, message: 'Truck deleted successfully' });
  } catch (error) {
    console.error('Delete truck error:', error.message);
    res.status(500).json({ success: false, message: 'Server error deleting truck' });
  }
};

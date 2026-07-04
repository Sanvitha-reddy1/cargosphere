import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Truck from '../models/Truck.js';
import Product from '../models/Product.js';
import Shipment from '../models/Shipment.js';
import { seedMockDb } from './mockDb.js';

const seedDB = async () => {
  // Always seed MockDB in-memory variables just in case we fall back later
  await seedMockDb();

  if (global.useMockDb) {
    console.log('Running with Mock Database. Skipping MongoDB seeding.');
    return;
  }

  try {
    // Check if User collection is empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const managerPassword = await bcrypt.hash('admin123', 10);
      const workerPassword = await bcrypt.hash('worker123', 10);

      await User.create([
        {
          name: 'John Doe',
          email: 'manager@cargosphere.com',
          password: managerPassword,
          role: 'manager'
        },
        {
          name: 'James Smith',
          email: 'worker@cargosphere.com',
          password: workerPassword,
          role: 'worker'
        }
      ]);
      console.log('MongoDB Seeded: 1 Manager, 1 Worker');
    }

    // Check if Truck collection is empty
    const truckCount = await Truck.countDocuments();
    if (truckCount === 0) {
      const trucksData = [
        {
          truckName: 'Volvo FH16',
          truckNumber: 'TRK-101',
          truckType: 'Cargo Carrier',
          capacity: 20000,
          interiorDimensions: { length: 13.6, width: 2.45, height: 2.7 },
          exteriorDimensions: { length: 14.0, width: 2.5, height: 3.0 },
          maximumWeight: 25000,
          driverName: 'Rajesh Kumar',
          licenseNumber: 'DL-1-GB-1234',
          status: 'Available',
          createdAt: new Date('2026-06-01T10:00:00Z'),
          updatedAt: new Date('2026-06-01T10:00:00Z')
        },
        {
          truckName: 'Scania R500',
          truckNumber: 'TRK-102',
          truckType: 'Heavy Duty',
          capacity: 22000,
          interiorDimensions: { length: 13.6, width: 2.45, height: 2.7 },
          exteriorDimensions: { length: 14.0, width: 2.5, height: 3.1 },
          maximumWeight: 27000,
          driverName: 'Sandeep Singh',
          licenseNumber: 'MH-02-EE-5678',
          status: 'In Transit',
          createdAt: new Date('2026-06-02T11:30:00Z'),
          updatedAt: new Date('2026-06-02T11:30:00Z')
        },
        {
          truckName: 'Mercedes-Benz Actros',
          truckNumber: 'TRK-103',
          truckType: 'Refrigerated',
          capacity: 18000,
          interiorDimensions: { length: 13.4, width: 2.4, height: 2.6 },
          exteriorDimensions: { length: 13.8, width: 2.5, height: 2.9 },
          maximumWeight: 23000,
          driverName: 'Amit Patel',
          licenseNumber: 'KA-03-MM-9012',
          status: 'Maintenance',
          createdAt: new Date('2026-06-03T09:15:00Z'),
          updatedAt: new Date('2026-06-03T09:15:00Z')
        },
        {
          truckName: 'MAN TGX',
          truckNumber: 'TRK-104',
          truckType: 'Box Truck',
          capacity: 15000,
          interiorDimensions: { length: 10.0, width: 2.4, height: 2.5 },
          exteriorDimensions: { length: 10.5, width: 2.5, height: 2.8 },
          maximumWeight: 19000,
          driverName: 'Vijay Sharma',
          licenseNumber: 'HR-55-AA-3456',
          status: 'Available',
          createdAt: new Date('2026-06-04T14:45:00Z'),
          updatedAt: new Date('2026-06-04T14:45:00Z')
        },
        {
          truckName: 'DAF XF',
          truckNumber: 'TRK-105',
          truckType: 'Flatbed',
          capacity: 25000,
          interiorDimensions: { length: 13.6, width: 2.45, height: 2.5 },
          exteriorDimensions: { length: 14.0, width: 2.5, height: 2.8 },
          maximumWeight: 30000,
          driverName: 'Vikram Rathore',
          licenseNumber: 'UP-16-BB-7890',
          status: 'In Transit',
          createdAt: new Date('2026-06-05T08:00:00Z'),
          updatedAt: new Date('2026-06-05T08:00:00Z')
        },
        {
          truckName: 'Iveco Stralis',
          truckNumber: 'TRK-106',
          truckType: 'Dry Van',
          capacity: 16000,
          interiorDimensions: { length: 11.5, width: 2.4, height: 2.5 },
          exteriorDimensions: { length: 12.0, width: 2.5, height: 2.8 },
          maximumWeight: 20000,
          driverName: 'Ramesh Patel',
          licenseNumber: 'GJ-01-XX-4321',
          status: 'Available',
          createdAt: new Date('2026-06-06T16:20:00Z'),
          updatedAt: new Date('2026-06-06T16:20:00Z')
        },
        {
          truckName: 'Volvo FM',
          truckNumber: 'TRK-107',
          truckType: 'Tanker',
          capacity: 21000,
          interiorDimensions: { length: 12.0, width: 2.4, height: 2.4 },
          exteriorDimensions: { length: 12.5, width: 2.5, height: 2.7 },
          maximumWeight: 26000,
          driverName: 'Karthik Subramanian',
          licenseNumber: 'TN-07-YY-8765',
          status: 'Available',
          createdAt: new Date('2026-06-07T12:00:00Z'),
          updatedAt: new Date('2026-06-07T12:00:00Z')
        },
        {
          truckName: 'Scania G410',
          truckNumber: 'TRK-108',
          truckType: 'Cargo Carrier',
          capacity: 19000,
          interiorDimensions: { length: 13.6, width: 2.45, height: 2.7 },
          exteriorDimensions: { length: 14.0, width: 2.5, height: 3.0 },
          maximumWeight: 24000,
          driverName: 'Manpreet Singh',
          licenseNumber: 'DL-2-CC-2345',
          status: 'In Transit',
          createdAt: new Date('2026-06-08T10:10:00Z'),
          updatedAt: new Date('2026-06-08T10:10:00Z')
        },
        {
          truckName: 'BharatBenz 2823R',
          truckNumber: 'TRK-109',
          truckType: 'Tipper',
          capacity: 12000,
          interiorDimensions: { length: 8.5, width: 2.3, height: 2.2 },
          exteriorDimensions: { length: 9.0, width: 2.4, height: 2.5 },
          maximumWeight: 16000,
          driverName: 'Rahul Shinde',
          licenseNumber: 'MH-43-ZZ-6789',
          status: 'Maintenance',
          createdAt: new Date('2026-06-09T15:30:00Z'),
          updatedAt: new Date('2026-06-09T15:30:00Z')
        },
        {
          truckName: 'Tata Prima 4930',
          truckNumber: 'TRK-110',
          truckType: 'Container',
          capacity: 30000,
          interiorDimensions: { length: 13.6, width: 2.45, height: 2.8 },
          exteriorDimensions: { length: 14.0, width: 2.5, height: 3.2 },
          maximumWeight: 35000,
          driverName: 'Anil Kumar',
          licenseNumber: 'KA-51-DD-1212',
          status: 'Available',
          createdAt: new Date('2026-06-10T11:00:00Z'),
          updatedAt: new Date('2026-06-10T11:00:00Z')
        }
      ];

      await Truck.insertMany(trucksData);
      console.log('MongoDB Seeded: 10 Trucks');
    }

    // Seed Products
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const productTemplates = [
        // Electronics
        { name: '4K Smart LED TV 55"', cat: 'Electronics', fragile: true, weight: 18, l: 1.2, w: 0.2, h: 0.8 },
        { name: 'Industrial Server Rack', cat: 'Electronics', fragile: false, weight: 85, l: 0.8, w: 0.8, h: 1.8 },
        { name: 'Lithium Battery Pack', cat: 'Electronics', fragile: false, weight: 45, l: 0.6, w: 0.4, h: 0.4 },
        { name: 'Industrial IoT Sensors', cat: 'Electronics', fragile: true, weight: 8, l: 0.4, w: 0.3, h: 0.3 },
        { name: 'UPS Power Backup System', cat: 'Electronics', fragile: false, weight: 65, l: 0.7, w: 0.5, h: 0.8 },
        { name: 'Enterprise Router Switch', cat: 'Electronics', fragile: true, weight: 12, l: 0.5, w: 0.4, h: 0.2 },
        { name: 'Solar Inverter Unit', cat: 'Electronics', fragile: false, weight: 35, l: 0.6, w: 0.4, h: 0.5 },
        { name: 'High-Speed Fiber Modems', cat: 'Electronics', fragile: true, weight: 6, l: 0.4, w: 0.3, h: 0.2 },
        // Furniture
        { name: 'Ergonomic Mesh Chair', cat: 'Furniture', fragile: false, weight: 15, l: 0.7, w: 0.7, h: 1.1 },
        { name: 'Executive Wooden Desk', cat: 'Furniture', fragile: false, weight: 55, l: 1.6, w: 0.8, h: 0.75 },
        { name: 'Steel Storage Cabinet', cat: 'Furniture', fragile: false, weight: 70, l: 0.9, w: 0.45, h: 1.85 },
        { name: 'Conference Room Table', cat: 'Furniture', fragile: false, weight: 110, l: 2.4, w: 1.2, h: 0.75 },
        { name: 'Modular Book Shelf', cat: 'Furniture', fragile: false, weight: 32, l: 0.8, w: 0.3, h: 1.6 },
        { name: 'Folding Banquet Chairs Pack', cat: 'Furniture', fragile: false, weight: 24, l: 0.6, w: 0.5, h: 0.9 },
        { name: 'Reception Soft Sofa', cat: 'Furniture', fragile: false, weight: 48, l: 1.8, w: 0.85, h: 0.8 },
        // Automotive
        { name: 'V8 Engine Block Assembly', cat: 'Automotive', fragile: false, weight: 180, l: 0.9, w: 0.8, h: 0.85 },
        { name: 'Alloy Wheels Box Set', cat: 'Automotive', fragile: false, weight: 40, l: 0.6, w: 0.6, h: 0.6 },
        { name: 'Heavy Duty Suspension Struts', cat: 'Automotive', fragile: false, weight: 30, l: 0.8, w: 0.3, h: 0.3 },
        { name: 'Automotive Lead-Acid Battery', cat: 'Automotive', fragile: false, weight: 22, l: 0.3, w: 0.2, h: 0.25 },
        { name: 'Cat-Back Exhaust System', cat: 'Automotive', fragile: false, weight: 28, l: 1.5, w: 0.4, h: 0.35 },
        { name: 'Brake Rotors & Pads Set', cat: 'Automotive', fragile: false, weight: 16, l: 0.35, w: 0.35, h: 0.2 },
        { name: 'Radiator Cooling Assembly', cat: 'Automotive', fragile: true, weight: 14, l: 0.8, w: 0.2, h: 0.65 },
        // Medical
        { name: 'Patient Vitals Monitor', cat: 'Medical', fragile: true, weight: 11, l: 0.45, w: 0.35, h: 0.4 },
        { name: 'Ultrasound Scanner Cart', cat: 'Medical', fragile: true, weight: 75, l: 0.75, w: 0.6, h: 1.35 },
        { name: 'Autoclave Sterilizer Tank', cat: 'Medical', fragile: false, weight: 95, l: 0.7, w: 0.7, h: 0.8 },
        { name: 'Mobile Surgical Light Arm', cat: 'Medical', fragile: true, weight: 52, l: 1.1, w: 0.4, h: 0.45 },
        { name: 'Stainless IV Stands Pack', cat: 'Medical', fragile: false, weight: 18, l: 1.6, w: 0.4, h: 0.4 },
        { name: 'Dental X-Ray Head Unit', cat: 'Medical', fragile: true, weight: 38, l: 0.65, w: 0.5, h: 0.55 },
        // Apparel
        { name: 'Denim Jeans Pallet Box', cat: 'Apparel', fragile: false, weight: 120, l: 1.2, w: 1.0, h: 1.0 },
        { name: 'Leather Jackets Crate', cat: 'Apparel', fragile: false, weight: 90, l: 1.1, w: 0.9, h: 0.85 },
        { name: 'Premium Sneakers Cartons', cat: 'Apparel', fragile: false, weight: 45, l: 0.8, w: 0.8, h: 0.8 },
        { name: 'Organic Cotton Tees Pack', cat: 'Apparel', fragile: false, weight: 70, l: 1.0, w: 0.8, h: 0.8 },
        // Machinery
        { name: 'Electric Motor 10 HP', cat: 'Machinery', fragile: false, weight: 140, l: 0.6, w: 0.45, h: 0.5 },
        { name: 'Pneumatic Press Cylinder', cat: 'Machinery', fragile: false, weight: 115, l: 0.85, w: 0.4, h: 0.4 },
        { name: 'Hydraulic Gear Pump Unit', cat: 'Machinery', fragile: false, weight: 62, l: 0.5, w: 0.35, h: 0.35 },
        { name: 'Industrial Fan Blower', cat: 'Machinery', fragile: false, weight: 78, l: 0.9, w: 0.9, h: 0.8 }
      ];

      const productsData = [];
      for (let i = 1; i <= 50; i++) {
        const template = productTemplates[(i - 1) % productTemplates.length];
        const category = template.cat;
        const name = `${template.name} v${Math.floor(i / 10) + 1}`;
        const sku = `SKU-${category.substring(0, 3).toUpperCase()}-${1000 + i}`;
        
        productsData.push({
          productName: name,
          sku,
          category,
          description: `Industrial grade ${name} optimized for logistics tracking and secure transit under CargoSphere operations.`,
          dimensions: {
            length: template.l,
            width: template.w,
            height: template.h
          },
          weight: template.weight,
          inventoryQuantity: 100 + (i * 5),
          fragile: template.fragile,
          stackable: !template.fragile,
          rotatable: true,
          maxStackCount: template.fragile ? 2 : 8,
          priority: i % 5 === 0 ? 'High' : i % 3 === 0 ? 'Low' : 'Medium',
          image: '',
          barcode: `BAR-${sku}`,
          qrCode: `QR-${sku}`,
          warehouseLocation: {
            zone: ['Zone A', 'Zone B', 'Zone C', 'Zone D'][i % 4],
            rack: `Rack ${Math.floor(i / 10) + 1}`,
            shelf: `Shelf ${(i % 5) + 1}`
          }
        });
      }

      await Product.insertMany(productsData);
      console.log('MongoDB Seeded: 50 Products');
    }

    // Seed Shipments
    const shipmentCount = await Shipment.countDocuments();
    if (shipmentCount === 0) {
      const trucks = await Truck.find();
      const products = await Product.find();

      const destinations = [
        'Mumbai Logistics Hub', 'Delhi Cargo Depot', 'Bangalore Storage Center',
        'Chennai Port Zone', 'Hyderabad Terminal 2', 'Kolkata Depot A',
        'Pune Distribution Center', 'Ahmedabad Freight Yard', 'Jaipur Crossing', 'Cochin Dock'
      ];

      const customers = [
        'TechCorp Solutions', 'Apex Retail Group', 'General Auto Parts',
        'Stellar Health Services', 'Vogue Apparel Corp', 'BuildForce Machinery'
      ];

      const statuses = [
        'Pending', 'Planning', 'Loading Plan Generated',
        'Loading Started', 'Loading Completed', 'Delivered', 'Cancelled'
      ];

      const shipmentsData = [];
      for (let i = 1; i <= 20; i++) {
        const truck = trucks[(i - 1) % trucks.length];
        const dest = destinations[i % destinations.length];
        const cust = customers[i % customers.length];
        
        // Select 3 random products
        const shipmentProducts = [];
        const pickedIndices = new Set();
        while (shipmentProducts.length < 3) {
          const randIdx = Math.floor(Math.random() * products.length);
          if (!pickedIndices.has(randIdx)) {
            pickedIndices.add(randIdx);
            const prod = products[randIdx];
            shipmentProducts.push({
              product: prod._id,
              quantity: 2 + (i % 4)
            });
          }
        }

        const expectedDate = new Date();
        expectedDate.setDate(expectedDate.getDate() + (i % 10) + 1);

        const status = statuses[i % statuses.length];

        shipmentsData.push({
          shipmentId: `SH-${1000 + i}`,
          destination: dest,
          customerName: cust,
          deliveryAddress: `Sector ${i * 4}, Industrial Layout, ${dest}`,
          deliveryPriority: i % 4 === 0 ? 'High' : i % 3 === 0 ? 'Low' : 'Medium',
          expectedDeliveryDate: expectedDate,
          truck: truck._id,
          driverName: truck.driverName,
          notes: `Handle with standard care. Consignment #${i} delivery schedule.`,
          status,
          products: shipmentProducts
        });
      }

      await Shipment.insertMany(shipmentsData);
      console.log('MongoDB Seeded: 20 Shipments');
    }
  } catch (error) {
    console.error('Failed to seed MongoDB:', error.message);
  }
};

export default seedDB;

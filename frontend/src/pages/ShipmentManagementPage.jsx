import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Plus,
  Search,
  Filter,
  Eye,
  Trash2,
  Sparkles,
  MapPin,
  Truck,
  AlertTriangle,
  X,
  FileText,
  CheckCircle,
  Clock,
  Ban
} from 'lucide-react';
import { getTrucks } from '../services/truckService.js';
import { getProducts } from '../services/productService.js';
import {
  getShipments,
  createShipment,
  deleteShipment
} from '../services/shipmentService.js';

const ShipmentManagementPage = () => {
  const navigate = useNavigate();

  // Data State
  const [shipments, setShipments] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewingShipment, setViewingShipment] = useState(null);

  // Form State
  const [formFields, setFormFields] = useState({
    destination: '',
    customerName: '',
    deliveryAddress: '',
    deliveryPriority: 'Medium',
    expectedDeliveryDate: '',
    truckId: '',
    notes: ''
  });

  // Chosen products inside form: Array of { product: Object, quantity: Number }
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedProductToAdd, setSelectedProductToAdd] = useState('');
  const [productQtyToAdd, setProductQtyToAdd] = useState(1);

  // Validation warnings
  const [validationError, setValidationError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const truckRes = await getTrucks();
      const productRes = await getProducts({ limit: 100 });
      const shipmentRes = await getShipments();

      if (truckRes) setTrucks(truckRes.data || truckRes.trucks || (Array.isArray(truckRes) ? truckRes : []));
      if (productRes) setAllProducts(productRes.products || productRes.data || (Array.isArray(productRes) ? productRes : []));
      if (shipmentRes) setShipments(shipmentRes.shipments || shipmentRes.data || (Array.isArray(shipmentRes) ? shipmentRes : []));
    } catch (err) {
      setError(err || 'Failed to load shipment logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered shipments
  const filteredShipments = shipments.filter((ship) => {
    const matchesStatus = statusFilter === 'All' || ship.status === statusFilter;
    const matchesSearch =
      ship.shipmentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ship.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ship.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Stats calculation
  const stats = {
    total: shipments.length,
    pending: shipments.filter((s) => s.status === 'Pending').length,
    planning: shipments.filter((s) => s.status === 'Planning').length,
    loading: shipments.filter((s) => s.status === 'Loading Plan Generated' || s.status === 'Loading Started').length,
    completed: shipments.filter((s) => s.status === 'Loading Completed' || s.status === 'Delivered').length,
    cancelled: shipments.filter((s) => s.status === 'Cancelled').length
  };

  // Selected Truck Object
  const selectedTruckObj = trucks.find((t) => t._id === formFields.truckId);
  const selectedTruckVol = selectedTruckObj
    ? selectedTruckObj.interiorDimensions.length *
      selectedTruckObj.interiorDimensions.width *
      selectedTruckObj.interiorDimensions.height
    : 0;

  // Running live shipment summary
  const shipmentWeight = selectedItems.reduce((sum, item) => sum + item.product.weight * item.quantity, 0);
  const shipmentVolume = selectedItems.reduce(
    (sum, item) =>
      sum +
      item.product.dimensions.length *
        item.product.dimensions.width *
        item.product.dimensions.height *
        item.quantity,
    0
  );

  // Validate form in real-time
  useEffect(() => {
    setValidationError('');

    if (!formFields.truckId) return;
    const truck = trucks.find((t) => t._id === formFields.truckId);
    if (!truck) return;

    // Weight capacity limit
    if (shipmentWeight > truck.capacity) {
      setValidationError(`Weight Limit Warning: Cargo weight (${shipmentWeight.toFixed(1)}kg) exceeds truck capacity (${truck.capacity}kg).`);
      return;
    }

    // Volume capacity limit
    if (shipmentVolume > selectedTruckVol) {
      setValidationError(`Volume Limit Warning: Cargo volume (${shipmentVolume.toFixed(2)}m³) exceeds truck payload volume (${selectedTruckVol.toFixed(2)}m³).`);
      return;
    }

    // Inventory check
    for (const item of selectedItems) {
      if (item.product.inventoryQuantity < item.quantity) {
        setValidationError(`Inventory Warning: "${item.product.productName}" requested quantity (${item.quantity}) exceeds available stock (${item.product.inventoryQuantity} left).`);
        return;
      }
    }
  }, [formFields.truckId, selectedItems, shipmentWeight, shipmentVolume, selectedTruckVol, trucks]);

  const handleAddProductItem = () => {
    if (!selectedProductToAdd) return;
    const prod = allProducts.find((p) => p._id === selectedProductToAdd);
    if (!prod) return;

    // Check duplicate
    const existing = selectedItems.find((item) => item.product._id === prod._id);
    if (existing) {
      const updated = selectedItems.map((item) =>
        item.product._id === prod._id
          ? { ...item, quantity: item.quantity + parseInt(productQtyToAdd) }
          : item
      );
      setSelectedItems(updated);
    } else {
      setSelectedItems([...selectedItems, { product: prod, quantity: parseInt(productQtyToAdd) }]);
    }

    // Reset dropdown
    setSelectedProductToAdd('');
    setProductQtyToAdd(1);
  };

  const handleRemoveProductItem = (idx) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== idx));
  };

  const handleQtyChange = (idx, newQty) => {
    const val = Math.max(1, parseInt(newQty) || 1);
    const updated = selectedItems.map((item, i) => (i === idx ? { ...item, quantity: val } : item));
    setSelectedItems(updated);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    // Hard validations
    if (!formFields.truckId) {
      setError('Please select a dispatch truck.');
      return;
    }
    if (selectedItems.length === 0) {
      setError('Please add at least one product to this shipment.');
      return;
    }
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      ...formFields,
      products: selectedItems.map((item) => ({
        productId: item.product._id,
        quantity: item.quantity
      }))
    };

    try {
      const res = await createShipment(payload);
      if (res.success) {
        setSuccess(`Shipment ${res.shipment.shipmentId} registered successfully.`);
        setShowCreateModal(false);
        // Reset form
        setFormFields({
          destination: '',
          customerName: '',
          deliveryAddress: '',
          deliveryPriority: 'Medium',
          expectedDeliveryDate: '',
          truckId: '',
          notes: ''
        });
        setSelectedItems([]);
        fetchData();
      }
    } catch (err) {
      setError(err || 'Failed to register shipment.');
    }
  };

  const handleDeleteShipment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel and delete this shipment? Item stocks will be restored.')) return;
    setError('');
    setSuccess('');
    try {
      const res = await deleteShipment(id);
      if (res.success) {
        setSuccess('Shipment record deleted successfully.');
        fetchData();
      }
    } catch (err) {
      setError(err || 'Failed to remove shipment.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Planning':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Loading Plan Generated':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Loading Started':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Loading Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Delivered':
        return 'bg-teal-50 text-teal-700 border-teal-100';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-display">Shipment Management</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Dispatch products, assign active freight trucks, validate spatial limits, and generate optimized 3D loading plans.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-md transition-smooth"
        >
          <Plus className="h-4.5 w-4.5" />
          Create Shipment
        </button>
      </div>

      {/* Dashboard Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Shipments', value: stats.total, color: 'text-brand-600 bg-brand-50 border-brand-100', icon: Layers },
          { label: 'Pending', value: stats.pending, color: 'text-slate-600 bg-slate-50 border-slate-100', icon: Clock },
          { label: 'Planning', value: stats.planning, color: 'text-blue-600 bg-blue-50 border-blue-100', icon: FileText },
          { label: 'Loading', value: stats.loading, color: 'text-purple-600 bg-purple-50 border-purple-100', icon: Sparkles },
          { label: 'Delivered', value: stats.completed, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: CheckCircle },
          { label: 'Cancelled', value: stats.cancelled, color: 'text-rose-600 bg-rose-50 border-rose-100', icon: Ban }
        ].map((item, idx) => (
          <div key={idx} className="bg-white border border-slate-200/85 p-4 rounded-xl shadow-sm flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
              <span className="text-lg font-extrabold text-slate-800">{item.value}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Toast notifications */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main shipments table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 h-4.5 w-4.5 my-auto" />
              <input
                type="text"
                placeholder="Search shipment ID, client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
              />
            </div>

            {/* Status Filter */}
            <div className="relative w-full sm:w-48">
              <Filter className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 h-4.5 w-4.5 my-auto" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth appearance-none cursor-pointer font-medium text-slate-600"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Planning">Planning</option>
                <option value="Loading Plan Generated">Loading Plan Generated</option>
                <option value="Loading Started">Loading Started</option>
                <option value="Loading Completed">Loading Completed</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listings */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-4">
              <div className="h-6 bg-slate-100 rounded-lg animate-pulse w-1/4"></div>
              <div className="h-10 bg-slate-50 rounded-xl animate-pulse"></div>
              <div className="h-10 bg-slate-50 rounded-xl animate-pulse"></div>
            </div>
          ) : filteredShipments.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-medium">
              <Layers className="h-12 w-12 mx-auto mb-3 text-slate-300" />
              No shipments found.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-100 text-left">
              <thead className="bg-slate-50/70 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Shipment ID</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Destination</th>
                  <th className="px-6 py-4">Assigned Truck</th>
                  <th className="px-6 py-4">Number of Products</th>
                  <th className="px-6 py-4">Total Weight</th>
                  <th className="px-6 py-4">Shipment Status</th>
                  <th className="px-6 py-4">Created Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                {filteredShipments.map((ship) => {
                  const numProducts = ship.products?.reduce((acc, p) => acc + p.quantity, 0) || 0;
                  const totalWeight = ship.products?.reduce((acc, p) => acc + (p.product?.weight || 0) * p.quantity, 0) || 0;
                  return (
                    <tr key={ship._id} className="hover:bg-slate-50/50 transition-smooth">
                      <td className="px-6 py-4 font-bold text-slate-900 font-mono text-xs">{ship.shipmentId}</td>
                      <td className="px-6 py-4">{ship.customerName}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{ship.destination}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {ship.truck ? (
                          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                            <Truck className="h-3.5 w-3.5 text-brand-500 shrink-0" />
                            <span>{ship.truck.truckName} ({ship.truck.truckNumber})</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs font-medium">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                        {numProducts} items
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                        {totalWeight.toFixed(1)} kg
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${getStatusBadge(ship.status)}`}>
                          {ship.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {ship.createdAt ? new Date(ship.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => setViewingShipment(ship)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-smooth"
                          title="View details"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => navigate(`/loading-plan?id=${ship._id}`)}
                          className="p-1.5 text-brand-600 hover:text-white hover:bg-brand-600 rounded-lg transition-smooth border border-brand-100"
                          title="3D Loading Plan"
                        >
                          <Sparkles className="h-4 w-4 inline mr-1" />
                          <span className="text-xs font-bold">3D Plan</span>
                        </button>
                        <button
                          onClick={() => handleDeleteShipment(ship._id)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-smooth"
                          title="Cancel Shipment"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* --- CREATE SHIPMENT MODAL --- */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800 font-display">Create Logistics Shipment</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 overflow-y-auto space-y-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Shipment Specs */}
              <div className="space-y-4">
                <span className="block text-xs font-extrabold text-brand-600 uppercase tracking-wider mb-2">Shipment Routing details</span>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Customer / Client Name</label>
                  <input
                    type="text"
                    required
                    value={formFields.customerName}
                    onChange={(e) => setFormFields({ ...formFields, customerName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Destination City/Hub</label>
                  <input
                    type="text"
                    required
                    value={formFields.destination}
                    onChange={(e) => setFormFields({ ...formFields, destination: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Delivery Address</label>
                  <input
                    type="text"
                    required
                    value={formFields.deliveryAddress}
                    onChange={(e) => setFormFields({ ...formFields, deliveryAddress: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                    <select
                      value={formFields.deliveryPriority}
                      onChange={(e) => setFormFields({ ...formFields, deliveryPriority: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Expected Delivery</label>
                    <input
                      type="date"
                      required
                      value={formFields.expectedDeliveryDate}
                      onChange={(e) => setFormFields({ ...formFields, expectedDeliveryDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth cursor-pointer text-slate-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Assign Dispatch Truck</label>
                    <select
                      required
                      value={formFields.truckId}
                      onChange={(e) => setFormFields({ ...formFields, truckId: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    >
                      <option value="">Select a Truck</option>
                      {trucks
                        .filter((t) => t.status === 'Available')
                        .map((t) => (
                          <option key={t._id} value={t._id}>
                            {t.truckName} ({t.truckNumber}) - Max: {t.capacity}kg
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Driver Name (Linked)</label>
                    <input
                      type="text"
                      disabled
                      value={selectedTruckObj ? selectedTruckObj.driverName : 'Select truck first'}
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-500 cursor-not-allowed font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Special dispatch notes</label>
                  <textarea
                    value={formFields.notes}
                    onChange={(e) => setFormFields({ ...formFields, notes: e.target.value })}
                    rows={2}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>
              </div>

              {/* Right Column: Cargo selection */}
              <div className="space-y-4 flex flex-col justify-between border-l border-slate-100 pl-6">
                <div>
                  <span className="block text-xs font-extrabold text-brand-600 uppercase tracking-wider mb-2">Package cargo ledger</span>
                  
                  {/* Select product row */}
                  <div className="bg-slate-50 p-4 border border-slate-200/60 rounded-xl space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Product</label>
                        <select
                          value={selectedProductToAdd}
                          onChange={(e) => setSelectedProductToAdd(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none cursor-pointer"
                        >
                          <option value="">Choose item...</option>
                          {allProducts.map((p) => (
                            <option key={p._id} value={p._id}>
                              {p.productName} ({p.sku}) - {p.inventoryQuantity} left
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={productQtyToAdd}
                          onChange={(e) => setProductQtyToAdd(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddProductItem}
                      className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs py-2 rounded-lg transition-smooth shadow-sm"
                    >
                      Add to Consignment
                    </button>
                  </div>

                  {/* Chosen Items List */}
                  <div className="mt-4 border border-slate-100 rounded-xl max-h-48 overflow-y-auto divide-y divide-slate-100 bg-white">
                    {selectedItems.length === 0 ? (
                      <div className="p-6 text-center text-xs font-medium text-slate-400">
                        No products added to shipment yet.
                      </div>
                    ) : (
                      selectedItems.map((item, idx) => (
                        <div key={idx} className="p-3 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <span className="block font-bold text-slate-800">{item.product.productName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{item.product.sku} ({item.product.weight}kg)</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleQtyChange(idx, e.target.value)}
                              className="w-12 text-center border border-slate-200 rounded p-1"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveProductItem(idx)}
                              className="text-rose-500 hover:text-rose-700 p-1"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Stacking warning / Summary */}
                <div className="space-y-4">
                  {validationError && (
                    <div className="p-3 bg-amber-50 border border-amber-100 text-amber-800 text-xs font-semibold rounded-xl flex items-start gap-2 animate-pulse">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {/* Stats comparison */}
                  {selectedTruckObj && (
                    <div className="border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500 space-y-2">
                      <div className="flex justify-between">
                        <span>Payload Weight Limit:</span>
                        <span className={shipmentWeight > selectedTruckObj.capacity ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                          {shipmentWeight.toFixed(1)}kg / {selectedTruckObj.capacity}kg ({Math.round((shipmentWeight / selectedTruckObj.capacity) * 100)}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Container Volume Limit:</span>
                        <span className={shipmentVolume > selectedTruckVol ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                          {shipmentVolume.toFixed(2)}m³ / {selectedTruckVol.toFixed(2)}m³ ({Math.round((shipmentVolume / selectedTruckVol) * 100)}%)
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-smooth"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={!!validationError}
                      className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl shadow-md transition-smooth disabled:bg-brand-300 disabled:cursor-not-allowed"
                    >
                      Register Shipment
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- VIEW SHIPMENT DETAILS MODAL --- */}
      {viewingShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col animate-slide-up">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                  S
                </div>
                <h3 className="text-base font-bold text-slate-800 font-display">
                  Shipment Consignment: {viewingShipment.shipmentId}
                </h3>
              </div>
              <button onClick={() => setViewingShipment(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Summary Specs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Customer Name</span>
                    <span className="text-sm font-bold text-slate-700">{viewingShipment.customerName}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Destination Hub</span>
                    <span className="text-sm font-bold text-slate-700">{viewingShipment.destination}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Delivery Address</span>
                    <span className="text-sm font-medium text-slate-600">{viewingShipment.deliveryAddress}</span>
                  </div>
                </div>

                <div className="space-y-3 border-l border-slate-100 pl-4">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Assigned Fleet Truck</span>
                    <span className="text-sm font-bold text-slate-700">
                      {viewingShipment.truck?.truckName || 'Unassigned'} ({viewingShipment.truck?.truckNumber})
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Expected Date</span>
                    <span className="text-sm font-bold text-slate-700">
                      {new Date(viewingShipment.expectedDeliveryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Priority Rating</span>
                    <span className="text-sm font-bold text-slate-700">{viewingShipment.deliveryPriority}</span>
                  </div>
                </div>
              </div>

              {/* Products Table */}
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <span className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider">Assigned Cargo Packages</span>
                <div className="border border-slate-100 rounded-xl overflow-hidden">
                  <table className="min-w-full divide-y divide-slate-100 text-left text-xs font-semibold text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-2">Item Name</th>
                        <th className="px-4 py-2">SKU</th>
                        <th className="px-4 py-2">Qty</th>
                        <th className="px-4 py-2">Total Weight</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {viewingShipment.products.map((item, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-slate-800">{item.product?.productName || 'Deleted Item'}</td>
                          <td className="px-4 py-2 text-slate-500 font-mono">{item.product?.sku || 'N/A'}</td>
                          <td className="px-4 py-2">{item.quantity} units</td>
                          <td className="px-4 py-2">{((item.product?.weight || 0) * item.quantity).toFixed(1)} kg</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {viewingShipment.notes && (
                <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Manager Notes</span>
                  <p className="text-xs text-slate-600 font-medium">{viewingShipment.notes}</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${getStatusBadge(viewingShipment.status)}`}>
                {viewingShipment.status}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewingShipment(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-smooth"
                >
                  Close Detail
                </button>
                <button
                  onClick={() => {
                    setViewingShipment(null);
                    navigate(`/loading-plan?id=${viewingShipment._id}`);
                  }}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl shadow-md transition-smooth"
                >
                  <Sparkles className="h-4 w-4 inline mr-1" />
                  Configure Loading Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipmentManagementPage;

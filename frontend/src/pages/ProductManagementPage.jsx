import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
  Sparkles,
  Package,
  Layers,
  ArrowUpDown,
  FileSpreadsheet
} from 'lucide-react';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../services/productService.js';

const ProductManagementPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null means adding
  const [showViewModal, setShowViewModal] = useState(null); // holds product object to view

  // Form State
  const [formData, setFormData] = useState({
    productName: '',
    sku: '',
    category: 'Electronics',
    description: '',
    length: '',
    width: '',
    height: '',
    weight: '',
    inventoryQuantity: '',
    fragile: false,
    stackable: true,
    rotatable: true,
    maxStackCount: 10,
    priority: 'Medium'
  });

  const categories = [
    'Electronics',
    'Furniture',
    'Automotive',
    'Medical',
    'Apparel',
    'Machinery'
  ];

  const fetchAllProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        search: searchQuery,
        category: categoryFilter,
        sort: `${sortField}-${sortOrder}`,
        page,
        limit: 10
      };
      const res = await getProducts(params);
      if (res.success) {
        setProducts(res.products);
        setTotalPages(res.pagination.pages || 1);
      }
    } catch (err) {
      setError(err || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllProducts();
  }, [searchQuery, categoryFilter, sortField, sortOrder, page]);

  // Handle Sort Click
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Open Modal for Add
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      productName: '',
      sku: '',
      category: 'Electronics',
      description: '',
      length: '',
      width: '',
      height: '',
      weight: '',
      inventoryQuantity: '',
      fragile: false,
      stackable: true,
      rotatable: true,
      maxStackCount: 10,
      priority: 'Medium'
    });
    setShowAddEditModal(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      productName: product.productName,
      sku: product.sku,
      category: product.category,
      description: product.description || '',
      length: product.dimensions.length,
      width: product.dimensions.width,
      height: product.dimensions.height,
      weight: product.weight,
      inventoryQuantity: product.inventoryQuantity,
      fragile: product.fragile,
      stackable: product.stackable,
      rotatable: product.rotatable,
      maxStackCount: product.maxStackCount || 10,
      priority: product.priority || 'Medium'
    });
    setShowAddEditModal(true);
  };

  // Submit Add / Edit Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validations
    if (parseFloat(formData.length) <= 0 || parseFloat(formData.width) <= 0 || parseFloat(formData.height) <= 0) {
      setError('Dimensions must be positive values.');
      return;
    }
    if (parseFloat(formData.weight) <= 0) {
      setError('Weight must be a positive value.');
      return;
    }
    if (parseInt(formData.inventoryQuantity) < 0) {
      setError('Inventory quantity cannot be negative.');
      return;
    }

    try {
      if (editingProduct) {
        // Edit Product
        const res = await updateProduct(editingProduct._id, formData);
        if (res.success) {
          setSuccess('Product updated successfully!');
          setShowAddEditModal(false);
          fetchAllProducts();
        }
      } else {
        // Add Product
        const res = await createProduct(formData);
        if (res.success) {
          setSuccess('Product created successfully!');
          setShowAddEditModal(false);
          fetchAllProducts();
        }
      }
    } catch (err) {
      setError(err || 'Failed to save product details.');
    }
  };

  // Handle Delete Click
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setError('');
    setSuccess('');
    try {
      const res = await deleteProduct(id);
      if (res.success) {
        setSuccess('Product deleted successfully.');
        fetchAllProducts();
      }
    } catch (err) {
      setError(err || 'Failed to delete product.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Panel */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 font-display">Product Catalogue</h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Manage cargo inventory metadata, sizes, fragile packing configurations, and stacking sequences.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-md shadow-brand-600/10 transition-smooth"
        >
          <Plus className="h-4.5 w-4.5" />
          Add New Product
        </button>
      </div>

      {/* Error & Success Toasts */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-sm font-medium rounded-xl flex items-center gap-2">
          <span>{success}</span>
        </div>
      )}

      {/* Filters, Search & Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        {/* Filter Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 h-4.5 w-4.5 my-auto" />
              <input
                type="text"
                placeholder="Search by name, SKU..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
              />
            </div>

            {/* Category Dropdown */}
            <div className="relative w-full sm:w-48">
              <Filter className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 h-4.5 w-4.5 my-auto" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth appearance-none cursor-pointer font-medium text-slate-600"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="h-4 w-4" />
            <span>Loaded: {products.length} Products</span>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 space-y-4">
              <div className="h-6 bg-slate-100 rounded-lg animate-pulse w-1/4"></div>
              <div className="h-10 bg-slate-50 rounded-xl animate-pulse"></div>
              <div className="h-10 bg-slate-50 rounded-xl animate-pulse"></div>
              <div className="h-10 bg-slate-50 rounded-xl animate-pulse"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-medium">
              <Package className="h-12 w-12 mx-auto mb-3 text-slate-300" />
              No products found matching filters.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-100 text-left">
              <thead className="bg-slate-50/70 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('sku')}>
                    <span className="flex items-center gap-1">
                      SKU
                      <ArrowUpDown className="h-3 w-3" />
                    </span>
                  </th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Dimensions (m)</th>
                  <th className="px-6 py-4 cursor-pointer" onClick={() => handleSort('weight')}>
                    <span className="flex items-center gap-1">
                      Weight
                      <ArrowUpDown className="h-3 w-3" />
                    </span>
                  </th>
                  <th className="px-6 py-4">Inventory</th>
                  <th className="px-6 py-4">Fragile</th>
                  <th className="px-6 py-4">Stackable</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/50 transition-smooth">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 font-bold shrink-0 shadow-inner">
                        {prod.productName.charAt(0)}
                      </div>
                      <div>
                        <span className="block font-bold text-slate-800 hover:text-brand-600 cursor-pointer" onClick={() => setShowViewModal(prod)}>
                          {prod.productName}
                        </span>
                        <span className="text-xs text-slate-400">{prod.priority} Priority</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-mono text-xs">{prod.sku}</td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-full">
                        {prod.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {prod.dimensions.length}m × {prod.dimensions.width}m × {prod.dimensions.height}m
                    </td>
                    <td className="px-6 py-4 text-slate-600">{prod.weight} kg</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded font-bold ${
                        prod.inventoryQuantity > 20 
                          ? 'bg-emerald-50 text-emerald-700' 
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {prod.inventoryQuantity} available
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {prod.fragile ? (
                        <span className="bg-rose-50 text-rose-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-rose-100">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">No</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {prod.stackable ? (
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-emerald-100">
                          Yes
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-amber-100">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => setShowViewModal(prod)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-smooth"
                        title="View Details"
                      >
                        <Eye className="h-4.5 w-4.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(prod)}
                        className="p-1.5 text-brand-600 hover:text-brand-800 rounded-lg hover:bg-brand-50 transition-smooth"
                        title="Edit Product"
                      >
                        <Edit2 className="h-4.5 w-4.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod._id)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 transition-smooth"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-slate-600">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-smooth disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-smooth disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* --- ADD / EDIT PRODUCT MODAL --- */}
      {showAddEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800 font-display">
                {editingProduct ? 'Edit Product Details' : 'Register New Cargo Product'}
              </h3>
              <button onClick={() => setShowAddEditModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={formData.productName}
                    onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">SKU Code (Unique)</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingProduct}
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth disabled:bg-slate-100 disabled:cursor-not-allowed uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                />
              </div>

              {/* Physical Properties */}
              <div className="border-t border-slate-100 pt-4">
                <span className="block text-xs font-extrabold text-brand-600 uppercase tracking-wider mb-3">Physical Specifications</span>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Length (m)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.length}
                      onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Width (m)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.width}
                      onChange={(e) => setFormData({ ...formData, width: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Height (m)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                    />
                  </div>
                </div>
              </div>

              {/* Inventory & Stacking */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Inventory Qty Available</label>
                  <input
                    type="number"
                    required
                    value={formData.inventoryQuantity}
                    onChange={(e) => setFormData({ ...formData, inventoryQuantity: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Maximum Stacking Limit</label>
                  <input
                    type="number"
                    value={formData.maxStackCount}
                    onChange={(e) => setFormData({ ...formData, maxStackCount: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-brand-500 transition-smooth"
                  />
                </div>
              </div>

              {/* Checkbox Toggles */}
              <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-4 text-slate-600 text-xs font-semibold">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.fragile}
                    onChange={(e) => setFormData({ ...formData, fragile: e.target.checked })}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 rounded cursor-pointer"
                  />
                  <span>Fragile Cargo</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.stackable}
                    onChange={(e) => setFormData({ ...formData, stackable: e.target.checked })}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 rounded cursor-pointer"
                  />
                  <span>Stackable</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.rotatable}
                    onChange={(e) => setFormData({ ...formData, rotatable: e.target.checked })}
                    className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 rounded cursor-pointer"
                  />
                  <span>Rotatable (3D placement)</span>
                </label>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Auto-generated placeholder barcode and QR code will be generated on save.</span>
              </div>

              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-smooth"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl shadow-md transition-smooth"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- VIEW PRODUCT DETAILS MODAL --- */}
      {showViewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                  {showViewModal.productName.charAt(0)}
                </div>
                <h3 className="text-base font-bold text-slate-800 font-display">
                  Product Metadata: {showViewModal.sku}
                </h3>
              </div>
              <button onClick={() => setShowViewModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Main Title & Image Frame */}
              <div className="flex gap-4">
                <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-extrabold text-2xl shadow-inner shrink-0">
                  {showViewModal.productName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-800">{showViewModal.productName}</h4>
                  <span className="inline-block bg-brand-50 text-brand-700 text-xs px-2.5 py-0.5 rounded-full font-bold mt-1">
                    {showViewModal.category}
                  </span>
                  <p className="text-xs text-slate-500 font-medium mt-1.5">{showViewModal.description}</p>
                </div>
              </div>

              {/* Spec Grid */}
              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div className="space-y-3">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Unit Dimensions</span>
                    <span className="text-sm font-bold text-slate-700">
                      {showViewModal.dimensions.length}m (L) × {showViewModal.dimensions.width}m (W) × {showViewModal.dimensions.height}m (H)
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Unit Weight</span>
                    <span className="text-sm font-bold text-slate-700">{showViewModal.weight} kg</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Priority Rating</span>
                    <span className={`text-sm font-bold ${
                      showViewModal.priority === 'High' ? 'text-rose-600' : showViewModal.priority === 'Low' ? 'text-slate-500' : 'text-amber-600'
                    }`}>
                      {showViewModal.priority}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 border-l border-slate-100 pl-4">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Stock Inventory</span>
                    <span className="text-sm font-bold text-slate-700">{showViewModal.inventoryQuantity} units available</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Stackability</span>
                    <span className="text-sm font-bold text-slate-700">
                      {showViewModal.stackable ? `Stackable (Max: ${showViewModal.maxStackCount || 8})` : 'Fragile / Do Not Stack'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">Rotatable Orientation</span>
                    <span className="text-sm font-bold text-slate-700">{showViewModal.rotatable ? 'Allowed' : 'Fixed Aspect'}</span>
                  </div>
                </div>
              </div>

              {/* Barcode & QR Code Display */}
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <span className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider">Tracking Codes</span>
                <div className="grid grid-cols-2 gap-4">
                  {/* Barcode Mock */}
                  <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl flex flex-col items-center justify-center shadow-inner">
                    {/* Barcode lines */}
                    <div className="w-full flex justify-between h-10 px-4 items-stretch mb-2">
                      {[1, 4, 2, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2].map((w, idx) => (
                        <div key={idx} className="bg-slate-800" style={{ width: `${w}px` }}></div>
                      ))}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      {showViewModal.barcode || `BAR-${showViewModal.sku}`}
                    </span>
                  </div>

                  {/* QR Code Mock */}
                  <div className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl flex flex-col items-center justify-center shadow-inner">
                    <div className="w-10 h-10 border-4 border-slate-800 p-1 grid grid-cols-3 gap-0.5 relative mb-2">
                      <div className="bg-slate-800"></div>
                      <div className="bg-transparent"></div>
                      <div className="bg-slate-800"></div>
                      <div className="bg-transparent"></div>
                      <div className="bg-slate-800"></div>
                      <div className="bg-transparent"></div>
                      <div className="bg-slate-800"></div>
                      <div className="bg-transparent"></div>
                      <div className="bg-slate-800"></div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500">
                      {showViewModal.qrCode || `QR-${showViewModal.sku}`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-end bg-slate-50/50">
              <button
                onClick={() => setShowViewModal(null)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-md transition-smooth"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagementPage;

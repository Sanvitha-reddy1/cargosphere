import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getTrucks,
  createTruck,
  updateTruck,
  deleteTruck
} from '../services/truckService.js';
import TruckFormModal from '../components/TruckFormModal.jsx';
import {
  Search,
  Filter,
  ArrowUpDown,
  Eye,
  Edit2,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Truck,
  RotateCcw
} from 'lucide-react';

const TruckManagementPage = () => {
  const navigate = useNavigate();
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Filter & Query States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit] = useState(5); // Show 5 per page to test pagination cleanly
  const [totalPages, setTotalPages] = useState(1);

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [formError, setFormError] = useState(null);

  // Delete Dialog States
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [truckToDelete, setTruckToDelete] = useState(null);

  // Alert/Notification State
  const [notification, setNotification] = useState(null);

  const fetchFleet = async () => {
    setLoading(true);
    try {
      const res = await getTrucks({
        search,
        status: statusFilter,
        type: typeFilter,
        sortBy,
        sortOrder,
        page,
        limit
      });
      if (res.success) {
        setTrucks(res.data);
        setTotal(res.pagination.total);
        setTotalPages(res.pagination.pages);
      }
    } catch (e) {
      showNotification('error', e || 'Failed to load fleet data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFleet();
  }, [search, statusFilter, typeFilter, sortBy, sortOrder, page]);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Sort Handler
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Form Submit Handler (Create & Update)
  const handleFormSubmit = async (data) => {
    setFormError(null);
    try {
      if (selectedTruck) {
        // Edit Mode
        const res = await updateTruck(selectedTruck._id, data);
        if (res.success) {
          showNotification('success', `Truck '${data.truckNumber}' updated successfully.`);
          setIsFormOpen(false);
          fetchFleet();
        }
      } else {
        // Add Mode
        const res = await createTruck(data);
        if (res.success) {
          showNotification('success', `Truck '${data.truckNumber}' created successfully.`);
          setIsFormOpen(false);
          fetchFleet();
        }
      }
    } catch (err) {
      setFormError(err);
    }
  };

  // Delete Action Handlers
  const openDeleteDialog = (truck) => {
    setTruckToDelete(truck);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!truckToDelete) return;
    try {
      const res = await deleteTruck(truckToDelete._id);
      if (res.success) {
        showNotification('success', `Truck '${truckToDelete.truckNumber}' deleted successfully.`);
        setIsDeleteOpen(false);
        setTruckToDelete(null);
        // Reset page to 1 if we empty this page
        if (trucks.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchFleet();
        }
      }
    } catch (err) {
      showNotification('error', err || 'Failed to delete truck.');
      setIsDeleteOpen(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setTypeFilter('');
    setPage(1);
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  return (
    <div className="space-y-6">
      {/* Notifications Header Alert */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-xl flex items-center gap-3 border animate-slide-up ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
              : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
          )}
          <span className="text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            Truck Management
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Configure fleet configurations, dimension limits, and status states.
          </p>
        </div>
        <div>
          <button
            onClick={() => {
              setSelectedTruck(null);
              setFormError(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 border border-transparent rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 transition-smooth shadow-md shadow-brand-600/10 hover:shadow-lg w-full sm:w-auto justify-center"
          >
            <Plus className="h-4 w-4" />
            Add Truck
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          {/* Search bar */}
          <div className="relative flex-1 w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search truck number, name, driver..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-500 focus:bg-white transition-smooth"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3 w-full md:w-auto">
            {/* Status Filter */}
            <div className="w-full sm:w-40 relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-500 focus:bg-white appearance-none pr-8 transition-smooth font-medium text-slate-700"
              >
                <option value="">All Statuses</option>
                <option value="Available">Available</option>
                <option value="In Transit">In Transit</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                <Filter className="h-3 w-3" />
              </span>
            </div>

            {/* Type Filter */}
            <div className="w-full sm:w-44 relative">
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-brand-500 focus:bg-white appearance-none pr-8 transition-smooth font-medium text-slate-700"
              >
                <option value="">All Truck Types</option>
                <option value="Cargo Carrier">Cargo Carrier</option>
                <option value="Heavy Duty">Heavy Duty</option>
                <option value="Refrigerated">Refrigerated</option>
                <option value="Box Truck">Box Truck</option>
                <option value="Flatbed">Flatbed</option>
                <option value="Dry Van">Dry Van</option>
                <option value="Container">Container</option>
              </select>
              <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                <Filter className="h-3 w-3" />
              </span>
            </div>

            {/* Reset Filters Button */}
            <button
              onClick={resetFilters}
              className="px-3 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-smooth text-slate-500 flex items-center justify-center"
              title="Reset Filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Truck Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th
                  onClick={() => handleSort('truckNumber')}
                  className="py-4 px-6 cursor-pointer hover:bg-slate-100 hover:text-slate-800 select-none transition-smooth"
                >
                  <div className="flex items-center gap-1.5">
                    Truck Number
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('truckName')}
                  className="py-4 px-6 cursor-pointer hover:bg-slate-100 hover:text-slate-800 select-none transition-smooth"
                >
                  <div className="flex items-center gap-1.5">
                    Truck Name
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-4 px-6">Truck Type</th>
                <th
                  onClick={() => handleSort('capacity')}
                  className="py-4 px-6 cursor-pointer hover:bg-slate-100 hover:text-slate-800 select-none transition-smooth"
                >
                  <div className="flex items-center gap-1.5">
                    Capacity
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-4 px-6">Interior Dimensions</th>
                <th className="py-4 px-6">Driver</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
              {loading ? (
                // Skeletons while loading
                Array.from({ length: limit }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded-full w-16"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded-full w-24"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded-full w-16"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded-full w-28"></div></td>
                    <td className="py-4 px-6"><div className="h-4 bg-slate-200 rounded-full w-24"></div></td>
                    <td className="py-4 px-6"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
                    <td className="py-4 px-6 text-right"><div className="h-8 bg-slate-200 rounded-full w-24 ml-auto"></div></td>
                  </tr>
                ))
              ) : trucks.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400 font-medium bg-slate-50/20">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Truck className="h-8 w-8 text-slate-300" />
                      <span>No trucks matched your search parameters.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                trucks.map((truck) => (
                  <tr key={truck._id} className="hover:bg-slate-50/50 transition-smooth">
                    <td className="py-4 px-6 font-bold text-slate-900">{truck.truckNumber}</td>
                    <td className="py-4 px-6 text-slate-800">{truck.truckName}</td>
                    <td className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {truck.truckType}
                    </td>
                    <td className="py-4 px-6 text-slate-800 font-semibold">{truck.capacity.toLocaleString()} kg</td>
                    <td className="py-4 px-6 text-xs text-slate-500 font-semibold">
                      {truck.interiorDimensions?.length}m × {truck.interiorDimensions?.width}m × {truck.interiorDimensions?.height}m
                    </td>
                    <td className="py-4 px-6 text-slate-600">{truck.driverName}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold select-none ${
                          truck.status === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : truck.status === 'In Transit'
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}
                      >
                        {truck.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/trucks/${truck._id}`)}
                          className="p-1.5 rounded-lg border border-slate-200/80 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-smooth"
                          title="View Specifications"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTruck(truck);
                            setFormError(null);
                            setIsFormOpen(true);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200/80 bg-white text-slate-500 hover:bg-slate-50 hover:text-brand-600 transition-smooth"
                          title="Edit details"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openDeleteDialog(truck)}
                          className="p-1.5 rounded-lg border border-slate-200/80 bg-white text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-smooth"
                          title="Delete truck"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {!loading && trucks.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
            <span className="text-xs font-semibold text-slate-400 uppercase">
              Showing {(page - 1) * limit + 1} - {Math.min(page * limit, total)} of {total} trucks
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-smooth"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setPage(index + 1)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-smooth ${
                    page === index + 1
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-1 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition-smooth"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Truck Create/Edit Form Modal */}
      <TruckFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        truckData={selectedTruck}
        error={formError}
      />

      {/* custom Confirmation Modal Dialog */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-2xl p-6 animate-slide-up space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  Delete Truck Record?
                </h3>
                <p className="text-sm font-medium text-slate-500">
                  Are you sure you want to delete truck <span className="font-semibold text-slate-800">{truckToDelete?.truckNumber}</span> ({truckToDelete?.truckName})? This operation cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setIsDeleteOpen(false);
                  setTruckToDelete(null);
                }}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-smooth"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 border border-transparent rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/10 hover:shadow-lg transition-smooth"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TruckManagementPage;

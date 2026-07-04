import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, AlertCircle } from 'lucide-react';

const TruckFormModal = ({ isOpen, onClose, onSubmit, truckData = null, error = null }) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      truckName: '',
      truckNumber: '',
      truckType: 'Cargo Carrier',
      capacity: '',
      interiorDimensions: { length: '', width: '', height: '' },
      exteriorDimensions: { length: '', width: '', height: '' },
      maximumWeight: '',
      driverName: '',
      licenseNumber: '',
      status: 'Available'
    }
  });

  // Watch fields for cross-validation
  const capacityValue = watch('capacity');
  const maxWeightValue = watch('maximumWeight');

  // Populate form if editing
  useEffect(() => {
    if (truckData) {
      reset({
        truckName: truckData.truckName || '',
        truckNumber: truckData.truckNumber || '',
        truckType: truckData.truckType || 'Cargo Carrier',
        capacity: truckData.capacity || '',
        interiorDimensions: {
          length: truckData.interiorDimensions?.length || '',
          width: truckData.interiorDimensions?.width || '',
          height: truckData.interiorDimensions?.height || ''
        },
        exteriorDimensions: {
          length: truckData.exteriorDimensions?.length || '',
          width: truckData.exteriorDimensions?.width || '',
          height: truckData.exteriorDimensions?.height || ''
        },
        maximumWeight: truckData.maximumWeight || '',
        driverName: truckData.driverName || '',
        licenseNumber: truckData.licenseNumber || '',
        status: truckData.status || 'Available'
      });
    } else {
      reset({
        truckName: '',
        truckNumber: '',
        truckType: 'Cargo Carrier',
        capacity: '',
        interiorDimensions: { length: '', width: '', height: '' },
        exteriorDimensions: { length: '', width: '', height: '' },
        maximumWeight: '',
        driverName: '',
        licenseNumber: '',
        status: 'Available'
      });
    }
  }, [truckData, isOpen, reset]);

  if (!isOpen) return null;

  const handleFormReset = () => {
    reset({
      truckName: '',
      truckNumber: '',
      truckType: 'Cargo Carrier',
      capacity: '',
      interiorDimensions: { length: '', width: '', height: '' },
      exteriorDimensions: { length: '', width: '', height: '' },
      maximumWeight: '',
      driverName: '',
      licenseNumber: '',
      status: 'Available'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative bg-white border border-slate-200 rounded-2xl w-full max-w-3xl shadow-2xl animate-slide-up flex flex-col my-8 max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <h2 className="text-xl font-bold text-slate-800 font-display">
            {truckData ? 'Edit Truck Details' : 'Add New Truck'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-smooth"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <span className="text-sm font-medium text-rose-800">{error}</span>
            </div>
          )}

          {/* Core Specifications */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Truck Name
              </label>
              <input
                type="text"
                placeholder="Volvo FH16"
                {...register('truckName', { required: 'Truck name is required' })}
                className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth ${
                  errors.truckName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
              {errors.truckName && (
                <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.truckName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Truck Number (Unique ID)
              </label>
              <input
                type="text"
                placeholder="TRK-101"
                {...register('truckNumber', { required: 'Truck number is required' })}
                className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth ${
                  errors.truckNumber ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
              {errors.truckNumber && (
                <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.truckNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Truck Type
              </label>
              <select
                {...register('truckType', { required: 'Truck type is required' })}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth"
              >
                <option value="Cargo Carrier">Cargo Carrier</option>
                <option value="Heavy Duty">Heavy Duty</option>
                <option value="Refrigerated">Refrigerated</option>
                <option value="Box Truck">Box Truck</option>
                <option value="Flatbed">Flatbed</option>
                <option value="Dry Van">Dry Van</option>
                <option value="Container">Container</option>
              </select>
            </div>
          </div>

          {/* Driver & License Specifications */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Driver Name
              </label>
              <input
                type="text"
                placeholder="Rajesh Kumar"
                {...register('driverName', { required: 'Driver name is required' })}
                className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth ${
                  errors.driverName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
              {errors.driverName && (
                <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.driverName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                License Number
              </label>
              <input
                type="text"
                placeholder="DL-1-GB-1234"
                {...register('licenseNumber', { required: 'License number is required' })}
                className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth ${
                  errors.licenseNumber ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
              {errors.licenseNumber && (
                <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.licenseNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Current Operational Status
              </label>
              <select
                {...register('status')}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth"
              >
                <option value="Available">Available</option>
                <option value="In Transit">In Transit</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          {/* Capacities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Interior Capacity Weight (kg)
              </label>
              <input
                type="number"
                placeholder="20000"
                {...register('capacity', {
                  required: 'Capacity is required',
                  min: { value: 1, message: 'Capacity must be greater than 0' },
                  validate: (value) => {
                    const maxW = parseFloat(maxWeightValue);
                    if (maxW && parseFloat(value) > maxW) {
                      return 'Capacity cannot exceed Maximum Weight limit';
                    }
                    return true;
                  }
                })}
                className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth ${
                  errors.capacity ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
              {errors.capacity && (
                <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.capacity.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Maximum Registered Weight Limit (kg)
              </label>
              <input
                type="number"
                placeholder="25000"
                {...register('maximumWeight', {
                  required: 'Maximum weight limit is required',
                  min: { value: 1, message: 'Maximum weight limit must be greater than 0' }
                })}
                className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:bg-white transition-smooth ${
                  errors.maximumWeight ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
              {errors.maximumWeight && (
                <p className="mt-1 text-xs text-rose-500 font-semibold">{errors.maximumWeight.message}</p>
              )}
            </div>
          </div>

          {/* Interior Dimensions */}
          <div>
            <span className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
              Interior Dimensions (Meters)
            </span>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Length (L)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="13.6"
                  {...register('interiorDimensions.length', {
                    required: 'Required',
                    min: { value: 0.01, message: 'Must be > 0' }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.interiorDimensions?.length ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Width (W)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="2.45"
                  {...register('interiorDimensions.width', {
                    required: 'Required',
                    min: { value: 0.01, message: 'Must be > 0' }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.interiorDimensions?.width ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Height (H)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="2.7"
                  {...register('interiorDimensions.height', {
                    required: 'Required',
                    min: { value: 0.01, message: 'Must be > 0' }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.interiorDimensions?.height ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
            </div>
            {(errors.interiorDimensions?.length || errors.interiorDimensions?.width || errors.interiorDimensions?.height) && (
              <p className="mt-1 text-xs text-rose-500 font-semibold">All interior dimensions must be positive values</p>
            )}
          </div>

          {/* Exterior Dimensions */}
          <div>
            <span className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
              Exterior Dimensions (Meters)
            </span>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Length (L)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="14.0"
                  {...register('exteriorDimensions.length', {
                    required: 'Required',
                    min: { value: 0.01, message: 'Must be > 0' }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.exteriorDimensions?.length ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Width (W)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="2.5"
                  {...register('exteriorDimensions.width', {
                    required: 'Required',
                    min: { value: 0.01, message: 'Must be > 0' }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.exteriorDimensions?.width ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Height (H)
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="3.0"
                  {...register('exteriorDimensions.height', {
                    required: 'Required',
                    min: { value: 0.01, message: 'Must be > 0' }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2 px-3 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.exteriorDimensions?.height ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                  }`}
                />
              </div>
            </div>
            {(errors.exteriorDimensions?.length || errors.exteriorDimensions?.width || errors.exteriorDimensions?.height) && (
              <p className="mt-1 text-xs text-rose-500 font-semibold">All exterior dimensions must be positive values</p>
            )}
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={handleFormReset}
              className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-smooth"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-smooth"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 border border-transparent rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-600/10 hover:shadow-lg transition-smooth"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TruckFormModal;

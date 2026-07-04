import React from 'react';
import { Layers, Boxes, Package, BarChart3, User, Sparkles, ArrowRight } from 'lucide-react';

const BasePlaceholder = ({ title, desc, icon: Icon, tag }) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-8 max-w-2xl mx-auto shadow-sm text-center space-y-6 mt-12 animate-slide-up">
      {/* Icon Frame */}
      <div className="mx-auto w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center shadow-inner relative">
        <Icon className="h-8 w-8" />
        <span className="absolute -top-1.5 -right-1.5 bg-brand-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm select-none">
          {tag || 'Soon'}
        </span>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-extrabold text-slate-800 font-display">{title}</h2>
        <p className="text-sm font-medium text-slate-500 max-w-md mx-auto">{desc}</p>
      </div>

      {/* Feature Preview List */}
      <div className="border border-slate-100 rounded-xl p-4 text-left max-w-md mx-auto space-y-3.5 bg-slate-50/50">
        <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Upcoming Features</span>
        <div className="space-y-2.5 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-brand-500 shrink-0" />
            <span>AI-optimized automation engine integration</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-brand-500 shrink-0" />
            <span>Real-time Socket.io synchronized state events</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-brand-500 shrink-0" />
            <span>Advanced PDF summary report downloads</span>
          </div>
        </div>
      </div>

      <button
        disabled
        className="mx-auto flex items-center gap-2 px-5 py-2.5 border border-slate-200 bg-slate-50 text-slate-400 rounded-xl text-sm font-semibold select-none cursor-not-allowed"
      >
        Configure Module
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};

export const ShipmentManagementPage = () => (
  <BasePlaceholder
    title="Shipment Management"
    desc="Coordinate, dispatch, and track ongoing client consignments. Assign inventory volumes to available trucks automatically."
    icon={Layers}
    tag="Phase 2"
  />
);

export const ProductManagementPage = () => (
  <BasePlaceholder
    title="Product Management"
    desc="Manage product catalogues, unit dimensions, weights, and fragile cargo packaging requirements for 3D load stacking."
    icon={Boxes}
    tag="Phase 2"
  />
);

export const LoadingPlanPage = () => (
  <BasePlaceholder
    title="3D Loading Plan"
    desc="Optimize container space with three.js visual loading animations. Reduces cargo shifting and maximizes truck payloads."
    icon={Package}
    tag="Phase 3"
  />
);

export const AnalyticsPage = () => (
  <BasePlaceholder
    title="Advanced Logistics Analytics"
    desc="Generate performance metrics regarding fleet fuel efficiency, load-density ratios, carbon credits, and driver schedules."
    icon={BarChart3}
    tag="Phase 2"
  />
);

export const ProfilePage = () => (
  <BasePlaceholder
    title="Profile & Settings"
    desc="Configure manager credentials, interface options, system API tokens, and notification dispatch routes."
    icon={User}
    tag="Core"
  />
);

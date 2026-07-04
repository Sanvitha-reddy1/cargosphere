import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth.js';
import { Eye, EyeOff, Lock, Mail, Users, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      email: 'manager@cargosphere.com',
      password: 'admin123',
      role: 'manager',
      rememberMe: false
    }
  });

  const selectedRole = watch('role');

  useEffect(() => {
    if (selectedRole === 'manager') {
      setValue('email', 'manager@cargosphere.com');
      setValue('password', 'admin123');
    } else if (selectedRole === 'worker') {
      setValue('email', 'worker@cargosphere.com');
      setValue('password', 'worker123');
    }
  }, [selectedRole, setValue]);

  const onSubmit = async (data) => {
    setApiError(null);
    setIsSubmitting(true);
    try {
      const result = await login(data.email, data.password, data.role, data.rememberMe);
      if (result.success) {
        if (result.user.role === 'manager') {
          navigate('/');
        } else {
          navigate('/worker/dashboard');
        }
      }
    } catch (err) {
      setApiError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Icon */}
        <div className="mx-auto h-12 w-12 rounded-xl bg-brand-600 flex items-center justify-center text-white font-extrabold font-display text-2xl shadow-md shadow-brand-500/20">
          C
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-slate-900 font-display">
          Welcome to CargoSphere
        </h2>
        <p className="mt-2 text-sm text-slate-500 font-medium">
          Logistics Management & 3D Load Optimization
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-slate-200/80 shadow-lg rounded-2xl sm:px-10 animate-slide-up">
          {apiError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <span className="text-sm font-medium text-rose-800">{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-400" />
                Select Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`relative flex items-center justify-center border rounded-xl py-3 px-4 text-sm font-semibold uppercase tracking-wider cursor-pointer transition-smooth select-none ${
                  selectedRole === 'manager'
                    ? 'border-brand-600 bg-brand-50/50 text-brand-700 shadow-sm shadow-brand-600/5 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}>
                  <input
                    type="radio"
                    value="manager"
                    {...register('role')}
                    className="sr-only"
                  />
                  <span>Manager</span>
                </label>
                <label className={`relative flex items-center justify-center border rounded-xl py-3 px-4 text-sm font-semibold uppercase tracking-wider cursor-pointer transition-smooth select-none ${
                  selectedRole === 'worker'
                    ? 'border-brand-600 bg-brand-50/50 text-brand-700 shadow-sm shadow-brand-600/5 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}>
                  <input
                    type="radio"
                    value="worker"
                    {...register('role')}
                    className="sr-only"
                  />
                  <span>Worker</span>
                </label>
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  placeholder="manager@cargosphere.com"
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.email
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-brand-500'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs font-semibold text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  className={`w-full bg-slate-50/50 border rounded-xl py-2.5 pl-10 pr-10 text-sm focus:outline-none focus:bg-white transition-smooth ${
                    errors.password
                      ? 'border-rose-400 focus:border-rose-500'
                      : 'border-slate-200 focus:border-brand-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-smooth"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs font-semibold text-rose-500 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  type="checkbox"
                  {...register('rememberMe')}
                  className="h-4 w-4 text-brand-600 focus:ring-brand-500 border-slate-300 rounded transition-smooth cursor-pointer"
                />
                <label htmlFor="rememberMe" className="ml-2 block text-sm font-medium text-slate-600 select-none cursor-pointer">
                  Remember me
                </label>
              </div>

              <div className="text-sm font-semibold">
                <a href="#forgot" className="text-brand-600 hover:text-brand-700 transition-smooth">
                  Forgot password?
                </a>
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 shadow-md shadow-brand-600/10 hover:shadow-lg disabled:bg-brand-400 disabled:shadow-none transition-smooth"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

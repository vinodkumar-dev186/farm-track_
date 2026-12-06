import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Tractor, Briefcase, Truck, Store, ShieldCheck, ArrowRight, Loader } from 'lucide-react';
import { api } from '../utils/api';

const DEMO_USERS = [
  {
    name: 'Kiran',
    role: 'Farmer',
    org: 'Kiran\'s Organic Farms',
    location: 'Kurnool, Andhra Pradesh',
    icon: Tractor,
    color: 'border-green-200 bg-green-50 hover:bg-green-100 text-green-700',
    badge: 'Primary Producer'
  },
  {
    name: 'Pranay',
    role: 'Buyer',
    org: 'Pranay Agro Aggregators Ltd',
    location: 'Kurnool Town, Andhra Pradesh',
    icon: Briefcase,
    color: 'border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700',
    badge: 'Aggregator'
  },
  {
    name: 'Lokesh',
    role: 'Transporter',
    org: 'Lokesh Logistics & Cold Chain',
    location: 'Hyderabad, Telangana',
    icon: Truck,
    color: 'border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700',
    badge: 'Logistics Partner'
  },
  {
    name: 'Vinod',
    role: 'Retailer',
    org: 'Vinod Fresh Retail Market',
    location: 'Kondapur, Hyderabad',
    icon: Store,
    color: 'border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-700',
    badge: 'Retail Outlet'
  },
  {
    name: 'FarmTrace Admin',
    role: 'Admin',
    org: 'FarmTrace HQ Operations',
    location: 'Bengaluru, Karnataka',
    icon: ShieldCheck,
    color: 'border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700',
    badge: 'Platform Control'
  }
];

export default function DemoLogin({ onLogin, currentUser }) {
  const navigate = useNavigate();
  const [loadingUser, setLoadingUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser) {
      const dashboardMap = {
        Farmer: '/dashboard/farmer',
        Buyer: '/dashboard/buyer',
        Transporter: '/dashboard/transporter',
        Retailer: '/dashboard/retailer',
        Admin: '/dashboard/admin'
      };
      navigate(dashboardMap[currentUser.role]);
    }
  }, [currentUser, navigate]);

  const handleLogin = async (demoUser) => {
    setLoadingUser(demoUser.name);
    setError('');
    try {
      const user = await api.demoLogin(demoUser.name, demoUser.role);
      onLogin(user);
      
      const dashboardMap = {
        Farmer: '/dashboard/farmer',
        Buyer: '/dashboard/buyer',
        Transporter: '/dashboard/transporter',
        Retailer: '/dashboard/retailer',
        Admin: '/dashboard/admin'
      };
      navigate(dashboardMap[user.role]);
    } catch (err) {
      setError(err.message || 'Login failed. Ensure backend API is active.');
    } finally {
      setLoadingUser(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 sm:py-24">
      <div className="text-center max-w-xl mx-auto mb-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-earth-900 tracking-tight font-display mb-3">
          Platform Demo Entry
        </h1>
        <p className="text-earth-500 text-sm">
          FarmTrace uses simulated session profiles for role-specific dashboard demonstrations. Select a supply chain role below to proceed.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-8 text-center font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEMO_USERS.map((demo) => {
          const Icon = demo.icon;
          const isLoading = loadingUser === demo.name;

          return (
            <button
              key={demo.name}
              disabled={loadingUser !== null}
              onClick={() => handleLogin(demo)}
              className={`flex flex-col text-left border rounded-2xl p-6 transition-all duration-300 shadow-sm ${
                loadingUser !== null ? 'opacity-65 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-md'
              } ${demo.color}`}
            >
              <div className="flex justify-between items-start w-full mb-6">
                <span className="text-xxs uppercase tracking-wider font-extrabold px-2.5 py-1 bg-white bg-opacity-70 rounded-full">
                  {demo.badge}
                </span>
                <Icon className="w-8 h-8" />
              </div>

              <div className="grow">
                <h3 className="text-lg font-bold text-earth-900 mb-1">{demo.name}</h3>
                <p className="text-xs font-semibold text-earth-600 mb-1">{demo.role}</p>
                <div className="text-xxs text-earth-500 mt-3 font-medium">
                  <p className="font-semibold">{demo.org}</p>
                  <p>{demo.location}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between w-full pt-4 border-t border-black border-opacity-5">
                <span className="text-xs font-bold text-earth-800">
                  {isLoading ? 'Accessing...' : 'Enter Dashboard'}
                </span>
                {isLoading ? (
                  <Loader className="w-4 h-4 animate-spin text-earth-800" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-earth-600 transition-transform group-hover:translate-x-1" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-16 text-center border-t border-earth-200 pt-8">
        <p className="text-xs text-earth-400 max-w-lg mx-auto">
          Public consumer verification routes (such as Batch searches and QR scanning) do not require authentication and can be accessed publicly from the main landing page.
        </p>
      </div>
    </div>
  );
}

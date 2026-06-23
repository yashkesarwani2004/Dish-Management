import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { ChefHat, Search, SlidersHorizontal, AlertTriangle, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar';
import DishCard from './components/DishCard';
import ToastContainer from './components/Toast';

// Configure backend URL from environment variables, defaulting to port 5000 locally
const BACKEND_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export default function App() {
  // State variables
  const [dishes, setDishes] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [togglingIds, setTogglingIds] = useState([]);
  const [toasts, setToasts] = useState([]);
  
  // Search and Filter status
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'published', 'draft'

  // Socket Reference
  const socketRef = useRef(null);

  // Helper to add toast messages
  const addToast = (message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type, duration }]);
  };

  // Helper to remove toast messages
  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch all dishes from API
  const fetchDishes = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/dishes`);
      if (response.data?.success) {
        setDishes(response.data.data);
      } else {
        throw new Error(response.data?.message || 'Failed to fetch dishes');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Server connection error.');
      addToast('Could not fetch dishes from backend server.', 'error');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // Socket.IO Setup
  useEffect(() => {
    console.log(`Connecting to Socket server at: ${BACKEND_URL}`);
    const socket = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Real-time synchronization connected!');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.warn('Real-time connection lost.');
    });

    // Handle real-time updates from other clients or backend toggle actions
    socket.on('dishUpdated', (updatedDish) => {
      console.log('Real-time update received:', updatedDish);
      
      setDishes((prevDishes) => {
        // Find existing dish to see if status actually changed (to prevent redundant alerts)
        const existingDish = prevDishes.find((d) => d.dishId === updatedDish.dishId);
        
        if (existingDish) {
          const statusText = updatedDish.isPublished ? 'Published' : 'Draft';
          addToast(
            `"${updatedDish.dishName}" status changed to ${statusText} by remote client.`,
            'realtime'
          );
          
          return prevDishes.map((d) => 
            d.dishId === updatedDish.dishId ? updatedDish : d
          );
        }
        return [updatedDish, ...prevDishes];
      });
    });

    // Handle database re-seed event broadcast
    socket.on('dishesSeeded', (seededDishes) => {
      console.log('Database was re-seeded:', seededDishes);
      setDishes(seededDishes);
      addToast('Database re-seeded successfully with initial values.', 'success');
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  // Fetch initial dishes on mount
  useEffect(() => {
    fetchDishes();
  }, []);

  // Handle Seeding database
  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/seed`);
      if (response.data?.success) {
        setDishes(response.data.data);
        addToast('Database seeded successfully!', 'success');
      } else {
        throw new Error(response.data?.message || 'Seeding failed');
      }
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.message || err.message || 'Seeding failed', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  // Handle Toggle Status
  const handleToggle = async (dishId) => {
    // Add to toggling array for load indicators
    setTogglingIds((prev) => [...prev, dishId]);
    
    try {
      const response = await axios.patch(`${BACKEND_URL}/api/dishes/${dishId}/toggle`);
      if (response.data?.success) {
        const updatedDish = response.data.data;
        
        // Optimistically/Directly update the state locally
        setDishes((prev) => 
          prev.map((d) => (d.dishId === dishId ? updatedDish : d))
        );
        
        const statusText = updatedDish.isPublished ? 'Published' : 'Draft';
        addToast(`Successfully set "${updatedDish.dishName}" as ${statusText}!`, 'success');
      } else {
        throw new Error(response.data?.message || 'Toggle operation failed');
      }
    } catch (err) {
      console.error(err);
      addToast(err.response?.data?.message || err.message || 'Failed to toggle status.', 'error');
    } finally {
      // Remove from toggling status
      setTogglingIds((prev) => prev.filter((id) => id !== dishId));
    }
  };

  // Filter & Search Logic
  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch = dish.dishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          dish.dishId.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = statusFilter === 'all' || 
                          (statusFilter === 'published' && dish.isPublished) || 
                          (statusFilter === 'draft' && !dish.isPublished);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Glow Effects */}
      <div className="glow-accent top-[-100px] left-[5%]" />
      <div className="glow-accent-secondary bottom-[-50px] right-[10%]" />

      {/* Header / Navbar */}
      <Navbar 
        isConnected={isConnected} 
        dishes={dishes} 
        onSeed={handleSeed} 
        isSeeding={isSeeding} 
      />

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 z-10">
        
        {/* Dash Title Section */}
        <section className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Interactive Dashboard
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Monitor, filter, and toggle dish menu status. Changes are synced instantly across all active dashboard views.
            </p>
          </div>
        </section>

        {/* Filter controls panel */}
        <section className="glass-panel rounded-2xl p-4 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/5">
          {/* Search bar */}
          <div className="relative flex-grow max-w-md">
            <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search by dish name or custom ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl glass-input text-sm"
            />
          </div>

          {/* Filters switches */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <div className="flex items-center gap-2 text-xs text-gray-400 font-semibold mr-1">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Status Filter:</span>
            </div>
            
            <div className="flex bg-black/40 rounded-xl p-1 border border-white/5">
              {['all', 'published', 'draft'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`text-xs font-semibold capitalize px-3.5 py-1.5 rounded-lg transition-all ${
                    statusFilter === filter
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Dynamic States Layout */}
        {loading ? (
          /* Loading Skeleton Grid */
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading dishes">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl glass-panel h-80 overflow-hidden flex flex-col gap-4 animate-pulse">
                <div className="h-48 bg-white/5" />
                <div className="p-5 flex-grow flex flex-col gap-3 justify-between">
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                  <div className="h-3 bg-white/5 rounded w-1/2" />
                  <div className="flex justify-between items-center border-t border-white/5 pt-4">
                    <div className="h-4 bg-white/5 rounded w-1/3" />
                    <div className="h-6 bg-white/10 rounded-full w-12" />
                  </div>
                </div>
              </div>
            ))}
          </section>
        ) : error ? (
          /* Error State Message */
          <section className="glass-panel border-rose-500/20 rounded-2xl p-12 text-center max-w-xl mx-auto flex flex-col items-center gap-4">
            <div className="h-16 w-16 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Database connection issue</h3>
              <p className="text-gray-400 mt-2 text-sm max-w-md">
                We're having trouble reaching the dish database server. Please ensure the backend is running locally on port 5000 or configure your deployment environment variables.
              </p>
            </div>
            <button
              onClick={() => fetchDishes(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-rose-600/15"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Connection</span>
            </button>
          </section>
        ) : filteredDishes.length === 0 ? (
          /* Empty State View */
          <section className="glass-panel rounded-2xl p-16 text-center max-w-xl mx-auto flex flex-col items-center gap-4">
            <div className="h-16 w-16 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full flex items-center justify-center">
              <ChefHat className="h-8 w-8 animate-bounce" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">No dishes found</h3>
              <p className="text-gray-400 mt-2 text-sm max-w-md">
                {searchQuery || statusFilter !== 'all'
                  ? 'No dishes match your active search terms or status filters. Try clearing filters or revising your query.'
                  : 'Your dish dashboard database is currently empty. Click the button below to seed it with initial recipes!'}
              </p>
            </div>
            
            {!(searchQuery || statusFilter !== 'all') ? (
              <button
                onClick={handleSeed}
                disabled={isSeeding}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-600/15"
              >
                {isSeeding ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <ChefHat className="h-4 w-4" />
                )}
                <span>{isSeeding ? 'Seeding dishes...' : 'Seed Sample Dishes'}</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm underline"
              >
                Reset Search Filters
              </button>
            )}
          </section>
        ) : (
          /* Dish Cards Grid Output */
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDishes.map((dish) => (
              <DishCard
                key={dish.dishId}
                dish={dish}
                onToggle={handleToggle}
                togglingIds={togglingIds}
              />
            ))}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/5 py-6 bg-black/20 text-center z-10 mt-12">
        <p className="text-xs text-gray-500">
          Dish Management Dashboard &bull; Powered by Node, Express, React, and Socket.IO &bull; &copy; {new Date().getFullYear()}
        </p>
      </footer>

      {/* Interactive Toasts Overlay */}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </div>
  );
}

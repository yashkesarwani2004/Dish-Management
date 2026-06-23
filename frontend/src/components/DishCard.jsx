import React from 'react';
import { Eye, EyeOff, Loader2, Sparkles } from 'lucide-react';

/**
 * Premium DishCard displays the image, name, ID, status badge, and an interactive toggle switch.
 */
export default function DishCard({ 
  dish, 
  onToggle, 
  togglingIds 
}) {
  const { id, dishId, dishName, imageUrl, isPublished } = dish;
  const isToggling = togglingIds.includes(dishId);

  return (
    <article className="group relative rounded-2xl glass-panel glass-panel-hover overflow-hidden flex flex-col h-full shadow-md animate-slide-up">
      {/* Decorative Glow inside cards for Published status */}
      {isPublished && (
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-emerald-500/5 to-transparent pointer-events-none" />
      )}

      {/* Dish Image Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-900 border-b border-white/5">
        <img
          src={imageUrl}
          alt={dishName}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        
        {/* Soft Image Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-95" />

        {/* Floating Badges on top of Image */}
        <div className="absolute top-3 left-3 flex gap-2">
          {/* Status Badge */}
          <span
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase backdrop-blur-md shadow-lg border transition-all duration-300 ${
              isPublished
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/10'
                : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${isPublished ? 'bg-emerald-400 animate-pulse-glow' : 'bg-slate-400'}`} />
            {isPublished ? 'Published' : 'Draft'}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <span className="bg-black/40 backdrop-blur-md border border-white/5 text-gray-300 font-mono text-[10px] px-2 py-0.5 rounded-md font-semibold tracking-wider">
            {dishId}
          </span>
        </div>
      </div>

      {/* Dish Info & Actions */}
      <div className="p-5 flex flex-col justify-between flex-grow gap-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight leading-snug group-hover:text-indigo-300 transition-colors duration-200 line-clamp-1">
            {dishName}
          </h3>
          <p className="text-xs text-gray-400 mt-1 font-mono">
            System ID: <span className="text-gray-300">{dishId}</span>
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/5 pt-4">
          <div className="flex items-center gap-2">
            {isPublished ? (
              <Eye className="h-4 w-4 text-indigo-400" />
            ) : (
              <EyeOff className="h-4 w-4 text-gray-500" />
            )}
            <span className="text-xs font-semibold text-gray-300">
              {isPublished ? 'Visible to customers' : 'Hidden from menu'}
            </span>
          </div>

          {/* Toggle Switch */}
          <button
            onClick={() => onToggle(dishId)}
            disabled={isToggling}
            aria-label={`Toggle publication for ${dishName}`}
            className="focus:outline-none"
          >
            <div
              className={`relative w-12 h-6.5 rounded-full p-0.5 transition-colors duration-300 flex items-center ${
                isPublished 
                  ? 'bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20' 
                  : 'bg-white/10 hover:bg-white/15 border border-white/5'
              } ${isToggling ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {/* Sliding Toggle Circle */}
              <div
                className={`toggle-dot h-5.5 w-5.5 rounded-full flex items-center justify-center shadow-md transform transition-all duration-300 ${
                  isPublished 
                    ? 'translate-x-5.5 bg-white' 
                    : 'translate-x-0 bg-gray-400'
                }`}
              >
                {isToggling ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                ) : isPublished ? (
                  <Sparkles className="h-3 w-3 text-indigo-600" />
                ) : null}
              </div>
            </div>
          </button>
        </div>
      </div>
    </article>
  );
}

import React, { useState } from "react";
import { HotelRoom } from "../types.js";
import { Star, ArrowUpDown, Building2 } from "lucide-react";

interface HotelResultsProps {
  rooms: HotelRoom[];
  onSelectRoom: (room: HotelRoom) => void;
  nightsCount: number;
}

type SortCriteria = "price-asc" | "price-desc" | "rating-desc" | "provider";

export default function HotelResults({ rooms, onSelectRoom, nightsCount }: HotelResultsProps) {
  const [sortBy, setSortBy] = useState<SortCriteria>("price-asc");

  // Get unique providers for count statistics
  const uniqueProviders = Array.from(new Set(rooms.map((r) => r.providerId)));

  // Sorting logic
  const sortedRooms = [...rooms].sort((a, b) => {
    switch (sortBy) {
      case "price-asc":
        return a.totalPrice - b.totalPrice;
      case "price-desc":
        return b.totalPrice - a.totalPrice;
      case "rating-desc":
        return (b.starRating || 0) - (a.starRating || 0);
      case "provider":
        return a.providerId.localeCompare(b.providerId);
      default:
        return 0;
    }
  });

  const getProviderPillStyle = (providerId: string, isLightBg: boolean) => {
    switch (providerId) {
      case "PremierStays":
        return isLightBg ? "bg-indigo-600 text-white" : "bg-indigo-600 text-white";
      case "BudgetNests":
        return isLightBg ? "bg-slate-800 text-white" : "bg-slate-700 text-white";
      case "EcoStops":
        return "bg-emerald-650 text-white";
      default:
        return "bg-slate-600 text-white";
    }
  };

  if (rooms.length === 0) {
    return (
      <div id="results-empty" className="bg-slate-900 border border-dashed border-slate-800 rounded-2xl p-12 text-center max-w-lg mx-auto mt-8">
        <Building2 className="w-12 h-12 text-slate-505 mx-auto mb-4" />
        <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">No Stays Found</h3>
        <p className="text-sm text-slate-400 mb-4 font-medium leading-relaxed">
          All rooms are currently booked or do not match your exact search combination. Try changing dates or selecting "All Room classes".
        </p>
      </div>
    );
  }

  return (
    <div id="results-container" className="space-y-6 mt-8">
      {/* Header and sorting widget */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between border-b border-slate-800 pb-4 gap-4">
        <div>
          <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white italic">
            Provider Results
          </h3>
          <p className="text-xs text-slate-400 font-mono uppercase mt-1 tracking-wider">
            {rooms.length} Matching Stays Found // Across {uniqueProviders.length} Active normalizers
          </p>
        </div>

        {/* Sort selector stylized */}
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5">
          <ArrowUpDown className="w-4 h-4 text-indigo-500" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Sort Stays</span>
          <select
            id="results-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortCriteria)}
            className="bg-transparent text-xs font-black text-white focus:outline-none cursor-pointer uppercase tracking-tight"
          >
            <option value="price-asc" className="bg-slate-900">Price: Low to High</option>
            <option value="price-desc" className="bg-slate-900">Price: High to Low</option>
            <option value="rating-desc" className="bg-slate-900">Highest Rated Stays</option>
            <option value="provider" className="bg-slate-900">Service Provider</option>
          </select>
        </div>
      </div>

      {/* Normalized stay listings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sortedRooms.map((room, index) => {
          // Highlight first element/cheapest room as premium white card just like standard theme blueprint!
          const isHighlighted = index === 0;
          const bgClass = isHighlighted
            ? "bg-white text-slate-950 transition-all shadow-xl"
            : "bg-slate-900 border border-slate-800 text-white transition-all";

          const subtextClass = isHighlighted ? "text-slate-500" : "text-slate-400";
          const borderClass = isHighlighted ? "border-slate-200" : "border-slate-800";

          return (
            <div
              key={room.id}
              id={`hotel-card-${room.id}`}
              className={`${bgClass} rounded-2xl p-6.5 md:p-8 flex flex-col justify-between`}
            >
              <div>
                {/* Provider badge + ratings line */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-black uppercase px-2.5 py-1 rounded tracking-widest ${getProviderPillStyle(
                        room.providerId,
                        isHighlighted
                      )}`}
                    >
                      {room.providerId}
                    </span>
                    {room.starRating && (
                      <div className="flex items-center gap-0.5">
                        {[...Array(room.starRating)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 fill-current ${
                              isHighlighted ? "text-amber-500" : "text-amber-400"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">
                    ID: {room.id.slice(0, 5)}
                  </span>
                </div>

                {/* Hotel Heading */}
                <div className="space-y-1">
                  <h4 className="text-2xl md:text-3xl font-black tracking-tighter leading-tight uppercase font-sans">
                    {room.hotelName}
                  </h4>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <span className="text-indigo-500">{room.roomType}</span>
                    <span className="text-slate-450">•</span>
                    <span>{room.cancellationPolicy}</span>
                  </div>
                </div>

                {/* Grid of Amenities */}
                {room.amenities && room.amenities.length > 0 ? (
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {room.amenities.map((amenity, i) => (
                      <span
                        key={i}
                        className={`text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-md border ${
                          isHighlighted
                            ? "bg-slate-50 text-slate-700 border-slate-200"
                            : "bg-slate-950 text-slate-300 border-slate-800"
                        }`}
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className={`mt-5 text-[10px] uppercase tracking-wider font-bold ${subtextClass}`}>
                    Stub normalized room amenities.
                  </div>
                )}
              </div>

              {/* Bottom stay cost and select action button */}
              <div className={`mt-6 pt-5 border-t ${borderClass} flex items-end justify-between`}>
                <div className="space-y-1">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Stay valuation (normalized)
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span
                      id={`price-night-${room.id}`}
                      className="text-3xl md:text-4xl font-extrabold tracking-tighter leading-none"
                    >
                      £{room.ratePerNight.toFixed(2)}
                    </span>
                    <span className={`text-[10px] uppercase font-bold tracking-widest ${subtextClass}`}>
                      / night
                    </span>
                  </div>
                  <div
                    id={`price-total-${room.id}`}
                    className={`text-[10px] font-bold uppercase tracking-wider ${subtextClass}`}
                  >
                    Est. Total for {nightsCount} night{nightsCount === 1 ? "" : "s"}:{" "}
                    <span className="font-extrabold text-xs">£{room.totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  id={`book-btn-${room.id}`}
                  onClick={() => onSelectRoom(room)}
                  className={`py-2 px-5 text-xs font-black uppercase border-b-2 tracking-widest transition-all cursor-pointer hover:border-indigo-500 hover:text-indigo-500 ${
                    isHighlighted ? "border-slate-950 text-slate-950" : "border-white text-white"
                  }`}
                >
                  Reserve Stay
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

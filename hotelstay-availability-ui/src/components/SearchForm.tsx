import React, { useState } from "react";
import { RoomType } from "../types.js";
import { DOMESTIC_CITIES, INTERNATIONAL_CITIES } from "../validator.js";
import { Search, Calendar, BedDouble, AlertCircle } from "lucide-react";

interface SearchFormProps {
  onSearch: (destination: string, checkIn: string, checkOut: string, roomType?: RoomType) => void;
  isLoading: boolean;
  initialValues?: {
    destination: string;
    checkIn: string;
    checkOut: string;
    roomType?: RoomType;
  };
}

export default function SearchForm({ onSearch, isLoading, initialValues }: SearchFormProps) {
  const [destination, setDestination] = useState(initialValues?.destination || "");
  const [checkIn, setCheckIn] = useState(initialValues?.checkIn || "");
  const [checkOut, setCheckOut] = useState(initialValues?.checkOut || "");
  const [roomType, setRoomType] = useState<RoomType | "">((initialValues?.roomType as RoomType) || "");
  const [error, setError] = useState<string | null>(null);

  // Today in YYYY-MM-DD
  const todayStr = new Date().toISOString().split("T")[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!destination) {
      setError("Please select a destination.");
      return;
    }
    if (!checkIn) {
      setError("Please select a check-in date.");
      return;
    }
    if (!checkOut) {
      setError("Please select a check-out date.");
      return;
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (end.getTime() <= start.getTime()) {
      setError("Check-out date must be strictly after your check-in date.");
      return;
    }

    onSearch(destination, checkIn, checkOut, roomType ? (roomType as RoomType) : undefined);
  };

  return (
    <form
      id="search-form"
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl transition-all"
    >
      <h2 className="text-xl font-black mb-6 uppercase tracking-tight text-white border-b border-indigo-500/20 pb-2">
        Stay Criteria & Orchestration
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Destination selector */}
        <div className="flex flex-col">
          <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
            Destination
          </label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
            <select
              id="search-dest-select"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer"
            >
              <option value="" disabled className="text-slate-500">Select city...</option>
              <optgroup label="Domestic (ID/Passport accepted)" className="bg-slate-900 text-slate-300">
                {DOMESTIC_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)} (United Kingdom)
                  </option>
                ))}
              </optgroup>
              <optgroup label="International (Passport required)" className="bg-slate-900 text-slate-300">
                {INTERNATIONAL_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Check In Date */}
        <div className="flex flex-col">
          <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
            Check-In
          </label>
          <div className="relative">
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500 pointer-events-none" />
            <input
              id="search-check-in-input"
              type="date"
              min={todayStr}
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                if (checkOut && new Date(checkOut) <= new Date(e.target.value)) {
                  const nextDay = new Date(e.target.value);
                  nextDay.setDate(nextDay.getDate() + 1);
                  setCheckOut(nextDay.toISOString().split("T")[0]);
                }
              }}
              className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Check Out Date */}
        <div className="flex flex-col">
          <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
            Check-Out
          </label>
          <div className="relative">
            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500 pointer-events-none" />
            <input
              id="search-check-out-input"
              type="date"
              min={checkIn ? (() => {
                const dayAfter = new Date(checkIn);
                dayAfter.setDate(dayAfter.getDate() + 1);
                return dayAfter.toISOString().split("T")[0];
              })() : todayStr}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* Room Type */}
        <div className="flex flex-col">
          <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
            Room Type
          </label>
          <div className="relative">
            <BedDouble className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
            <select
              id="search-room-type-select"
              value={roomType}
              onChange={(e) => setRoomType(e.target.value as RoomType | "")}
              className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer"
            >
              <option value="">All Room Classes</option>
              <option value={RoomType.Standard}>{RoomType.Standard}</option>
              <option value={RoomType.Deluxe}>{RoomType.Deluxe}</option>
              <option value={RoomType.Suite}>{RoomType.Suite}</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3.5 bg-rose-950/50 border border-rose-800/80 rounded-xl text-rose-200 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      <button
        id="search-submit-btn"
        type="submit"
        disabled={isLoading}
        className="w-full bg-indigo-600 hover:bg-slate-100 hover:text-slate-950 text-white py-4 rounded-xl font-black uppercase tracking-widest mt-6 transition-all duration-300 flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Querying Providers...</span>
          </>
        ) : (
          <>
            <Search className="w-4 h-4" />
            <span>Execute Search</span>
          </>
        )}
      </button>
    </form>
  );
}

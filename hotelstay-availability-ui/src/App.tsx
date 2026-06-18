import React, { useState } from "react";
import Header from "./components/Header.tsx";
import SearchForm from "./components/SearchForm.tsx";
import HotelResults from "./components/HotelResults.tsx";
import ReservationModal from "./components/ReservationModal.tsx";
import ConfirmationScreen from "./components/ConfirmationScreen.tsx";
import FindReservation from "./components/FindReservation.tsx";
import { HotelRoom, RoomType, ReservationResponse, ReservationRequest } from "./types.ts";
import { AlertTriangle, Sparkles } from "lucide-react";

export default function App() {
  // Navigation tabs
  const [tab, setTab] = useState<"search" | "find">("search");

  // Search state variables
  const [searchParams, setSearchParams] = useState<{
    destination: string;
    checkIn: string;
    checkOut: string;
    roomType?: RoomType;
  } | null>(null);

  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [searchDone, setSearchDone] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Reservation states
  const [selectedRoom, setSelectedRoom] = useState<HotelRoom | null>(null);
  const [confirmedReservation, setConfirmedReservation] = useState<ReservationResponse | null>(null);

  // Nights count calculator
  const nightsCount = searchParams
    ? (() => {
        const start = new Date(searchParams.checkIn);
        const end = new Date(searchParams.checkOut);
        return Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      })()
    : 1;

  // Search handler (triggers API fetch)
  const handleSearch = async (
    destination: string,
    checkIn: string,
    checkOut: string,
    roomType?: RoomType
  ) => {
    setIsLoading(true);
    setSearchError(null);
    setSearchDone(false);
    setSearchParams({ destination, checkIn, checkOut, roomType });
    setRooms([]);

    try {
      let url = `/api/hotels/search?destination=${encodeURIComponent(destination)}&checkIn=${checkIn}&checkOut=${checkOut}`;
      if (roomType) {
        url += `&roomType=${roomType}`;
      }

      const res = await fetch(url);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to search hotel rooms.");
      }

      const data = (await res.json()) as HotelRoom[];
      setRooms(data);
      setSearchDone(true);
    } catch (err: any) {
      console.error(err);
      setSearchError(err.message || "An unexpected error occurred while searching.");
    } finally {
      setIsLoading(false);
    }
  };

  // Reservation booking execution handler (triggers POST API)
  const handleConfirmReservation = async (payload: ReservationRequest) => {
    const res = await fetch("/api/hotels/reserve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || "Failed to complete reservation.");
    }

    const data = (await res.json()) as ReservationResponse;
    setConfirmedReservation(data);
  };

  const handleResetSearch = () => {
    setSearchParams(null);
    setRooms([]);
    setSearchDone(false);
    setConfirmedReservation(null);
    setSelectedRoom(null);
    setSearchError(null);
    setTab("search");
  };

  return (
    <div id="root-app" className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Brand Header */}
      <Header currentTab={tab} onTabChange={(newTab) => {
        setTab(newTab);
        // Clear active reservation when swapping to avoid locking
        if (newTab === "find") {
          setSelectedRoom(null);
        }
      }} />

      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-10 md:py-16">
        {tab === "find" ? (
          /* Find Reservations tab */
          <FindReservation />
        ) : confirmedReservation ? (
          /* booking confirmed state view */
          <ConfirmationScreen
            reservation={confirmedReservation}
            onReset={handleResetSearch}
          />
        ) : (
          /* Search, results and modal selectors flow */
          <div className="space-y-12 animate-fade-in">
            {/* Search and context banner */}
            <div className="max-w-3xl mx-auto text-center space-y-4 mb-6 md:mb-10">
              <span className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-full text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Unified Provider HUB</span>
              </span>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter leading-none uppercase">
                ACCOMMODATION<span className="text-indigo-500"> DISPATCH</span>
              </h1>
              <p className="text-sm text-slate-400 max-w-xl mx-auto font-medium leading-relaxed">
                Aggregated accommodation orchestration engine delivering real-time rates, deterministic data normalization, and instant checkouts.
              </p>
            </div>

            {/* Core Search Form */}
            <div className="max-w-5xl mx-auto">
              <SearchForm
                onSearch={handleSearch}
                isLoading={isLoading}
                initialValues={
                  searchParams
                    ? {
                        destination: searchParams.destination,
                        checkIn: searchParams.checkIn,
                        checkOut: searchParams.checkOut,
                        roomType: searchParams.roomType
                      }
                    : undefined
                }
              />
            </div>

            {/* Search/API Server error banner */}
            {searchError && (
              <div id="search-error-banner" className="max-w-5xl mx-auto p-4.5 bg-rose-950/40 border border-rose-900/50 rounded-xl text-rose-200 text-xs font-bold flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-black uppercase tracking-widest text-[9px]">Query Failure Warning</h4>
                  <p className="mt-1 font-mono">{searchError}</p>
                </div>
              </div>
            )}

            {/* Core Hotel Results List */}
            {isLoading && (
              <div id="search-loading" className="flex flex-col items-center justify-center py-20 text-center">
                <div className="relative w-14 h-14 mb-4">
                  <div className="absolute inset-0 border-4 border-slate-900 rounded-full" />
                  <div className="absolute inset-0 border-4 border-t-indigo-600 rounded-full animate-spin" />
                </div>
                <h4 className="text-base font-black uppercase tracking-widest text-white">Consolidating Providers</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs uppercase font-mono tracking-tighter">
                  Aynchronously normalizing room data blocks from active provider stubs...
                </p>
              </div>
            )}

            {searchDone && !isLoading && !searchError && (
              <div className="max-w-5xl mx-auto">
                <HotelResults
                  rooms={rooms}
                  onSelectRoom={(room) => setSelectedRoom(room)}
                  nightsCount={nightsCount}
                />
              </div>
            )}
          </div>
        )}

        {/* Floating Reservation Form Modal */}
        {selectedRoom && searchParams && (
          <ReservationModal
            room={selectedRoom}
            checkIn={searchParams.checkIn}
            checkOut={searchParams.checkOut}
            destination={searchParams.destination}
            onClose={() => setSelectedRoom(null)}
            onConfirm={handleConfirmReservation}
          />
        )}
      </main>

      {/* Footer diagnostic block */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-8 select-none mt-16 text-center">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex gap-4 items-center">
            <div className="h-2 w-12 bg-indigo-600 rounded-full"></div>
            <div className="h-2 w-32 bg-slate-900 rounded-full"></div>
          </div>
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
            Validation: XUnit 2.5.0 // Moq 4.20 // Async Enforced
          </div>
        </div>
      </footer>
    </div>
  );
}

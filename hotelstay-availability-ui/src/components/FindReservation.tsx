import React, { useState } from "react";
import { ReservationResponse } from "../types.js";
import { Search, Loader2, AlertCircle, Calendar, Ticket } from "lucide-react";

export default function FindReservation() {
  const [reference, setReference] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reservation, setReservation] = useState<ReservationResponse | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim()) return;

    setIsLoading(true);
    setError(null);
    setReservation(null);

    try {
      const formattedRef = reference.trim().toUpperCase();
      const res = await fetch(`/api/hotels/reservation/${formattedRef}`);
      
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(`Reservation reference '${formattedRef}' not found.`);
        }
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to retrieve booking information.");
      }

      const data = await res.json();
      setReservation(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8">
      {/* Search Input Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Retrieve Reservation</h3>
        <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6">
          Query stored bookings on the normalized stub layer. Enter user-alphanumeric code (e.g. HS-XXXXXX) below to fetch active stay records.
        </p>

        <form onSubmit={handleSearch} className="flex gap-4">
          <input
            id="find-ref-input"
            type="text"
            required
            placeholder="e.g. HS-AH98V2"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="flex-grow px-4 py-3.5 bg-slate-950 border border-slate-800 rounded-xl text-sm font-black uppercase tracking-widest text-white placeholder:normal-case placeholder:text-slate-650 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button
            id="find-submit-btn"
            type="submit"
            disabled={isLoading || !reference.trim()}
            className="px-6 py-3.5 bg-indigo-600 hover:bg-white hover:text-slate-950 disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Look Up</span>
          </button>
        </form>

        {error && (
          <div id="find-error-banner" className="mt-4 p-4 bg-rose-950/40 border border-rose-900/50 rounded-xl text-rose-200 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Stylized boarding-pass style ticket */}
      {reservation && (
        <div id="find-result-ticket" className="bg-white text-slate-950 rounded-2xl border-2 border-indigo-500 overflow-hidden shadow-2xl animate-fade-in">
          {/* Ticket Header */}
          <div className="bg-slate-950 text-white p-6 flex justify-between items-center border-b border-dashed border-slate-800">
            <div>
              <span className="text-[9px] font-black tracking-[0.2em] text-indigo-400 uppercase">Normalized Stay Ticket</span>
              <h4 className="text-xl font-black uppercase tracking-tight">{reservation.hotelName}</h4>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono text-indigo-400 block uppercase tracking-widest">HS Ref Code</span>
              <span className="text-md font-black font-mono text-white select-all">{reservation.referenceNumber}</span>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Primary Guest</span>
                <span className="text-sm font-black uppercase text-slate-900 tracking-tight">{reservation.guestName}</span>
              </div>
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Service Normalizer</span>
                <span className="inline-block px-2 py-0.5 bg-indigo-600 text-white text-[10px] mt-0.5 font-black uppercase rounded">
                  {reservation.providerId}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">CHECK-IN DATE</span>
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 mt-1 uppercase">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{reservation.checkIn}</span>
                </div>
              </div>
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">CHECK-OUT DATE</span>
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 mt-1 uppercase">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{reservation.checkOut}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 grid grid-cols-2 gap-4">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Room Category</span>
                <span className="text-xs font-black text-slate-900 uppercase">{reservation.roomType} Classification</span>
              </div>
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Identification doc</span>
                <span className="text-xs font-bold text-slate-700 uppercase">
                  {reservation.documentType} ({reservation.documentNumber})
                </span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Charged price</span>
                <div className="text-3xl font-black tracking-tight text-slate-950">£{reservation.totalPrice.toFixed(2)}</div>
                <span className="text-[9px] font-extrabold uppercase text-emerald-600 block">{reservation.cancellationPolicy}</span>
              </div>
              
              <button
                onClick={() => window.print()}
                className="w-full md:w-auto px-5 py-3 bg-slate-950 hover:bg-slate-800 text-white hover:text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all gap-1.5 flex items-center justify-center cursor-pointer"
              >
                <Ticket className="w-4 h-4" />
                <span>Print Ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React from "react";
import { ReservationResponse } from "../types.js";
import { Calendar, ArrowLeft, Ticket } from "lucide-react";

interface ConfirmationScreenProps {
  reservation: ReservationResponse;
  onReset: () => void;
}

export default function ConfirmationScreen({ reservation, onReset }: ConfirmationScreenProps) {
  return (
    <div
      id="confirmation-view"
      className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center mt-8 space-y-6 animate-fade-in text-white"
    >
      {/* Checkmark Icon Banner */}
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 bg-slate-950 rounded-full flex items-center justify-center mb-4 border border-indigo-500/30">
          <span className="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)]"></span>
        </div>
        <h2 className="text-3xl font-black uppercase tracking-tight text-white font-sans">Booking Locked</h2>
        <p className="text-xs text-slate-400 mt-1.5 font-medium leading-relaxed uppercase tracking-wider">
          Normalized reference generated successfully. Stored on backend stub.
        </p>
      </div>

      {/* Ticket Details Core Card */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-left space-y-4">
        {/* Booking Reference and Provider info */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div>
            <span className="text-[9px] font-black uppercase text-indigo-500 tracking-widest leading-none">Booking Reference code</span>
            <div id="booking-reference-text" className="text-xl font-black text-white font-mono select-all mt-1">
              {reservation.referenceNumber}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest block leading-none">Provider</span>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded tracking-wider">
              {reservation.providerId}
            </span>
          </div>
        </div>

        {/* Guest, Hotel and Stay info */}
        <div className="space-y-4 py-2">
          {/* Hotel Name */}
          <div>
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Hotel Stays</span>
            <span className="text-base font-black uppercase tracking-tight text-white block">{reservation.hotelName}</span>
            <span className="text-xs text-indigo-400 block mt-0.5 uppercase font-bold">{reservation.roomType} class</span>
          </div>

          {/* Guest and Document type */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block font-bold">Primary Guest</span>
              <span className="text-xs font-bold text-slate-300 uppercase">{reservation.guestName}</span>
            </div>
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block font-bold">ID Document File</span>
              <span className="text-xs font-bold text-slate-300 uppercase">
                {reservation.documentType} ({reservation.documentNumber})
              </span>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-3">
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block font-bold">CHECK-IN</span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mt-1 uppercase">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                <span>{reservation.checkIn}</span>
              </div>
            </div>
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block font-bold">CHECK-OUT</span>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mt-1 uppercase">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                <span>{reservation.checkOut}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
          <div>
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Cancellation</span>
            <span className="text-xs font-bold text-emerald-500 block mt-0.5 uppercase">{reservation.cancellationPolicy}</span>
          </div>
          <div className="text-right">
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Total Price</span>
            <span className="text-xl font-black text-white block">£{reservation.totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => window.print()}
          className="w-full py-3.5 bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-xl text-xs font-black uppercase tracking-widest transition-all gap-1.5 flex items-center justify-center cursor-pointer"
        >
          <Ticket className="w-4 h-4" />
          <span>Print Receipt</span>
        </button>

        <button
          onClick={onReset}
          className="w-full py-3.5 bg-indigo-600 hover:bg-white hover:text-slate-950 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>New Query</span>
        </button>
      </div>
    </div>
  );
}

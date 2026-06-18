import React, { useState } from "react";
import { HotelRoom, DocumentType, ReservationRequest } from "../types.js";
import { X, Shield, Landmark, User, FileDigit, AlertTriangle } from "lucide-react";
import { validateDocument, INTERNATIONAL_CITIES } from "../validator.js";

interface ReservationModalProps {
  room: HotelRoom | null;
  checkIn: string;
  checkOut: string;
  destination: string;
  onClose: () => void;
  onConfirm: (payload: ReservationRequest) => Promise<void>;
}

export default function ReservationModal({
  room,
  checkIn,
  checkOut,
  destination,
  onClose,
  onConfirm
}: ReservationModalProps) {
  const [guestName, setGuestName] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>(DocumentType.Passport);
  const [documentNumber, setDocumentNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!room) return null;

  const isInternational = INTERNATIONAL_CITIES.includes(destination.toLowerCase().trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Document validation
    const clientValResult = validateDocument(
      destination,
      guestName,
      documentType,
      documentNumber
    );

    if (!clientValResult.isValid) {
      setError(`Client Validation: ${clientValResult.message}`);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: ReservationRequest = {
        destination,
        checkIn,
        checkOut,
        roomType: room.roomType,
        ratePerNight: room.ratePerNight,
        totalPrice: room.totalPrice,
        hotelName: room.hotelName,
        providerId: room.providerId,
        guestName,
        documentType,
        documentNumber
      };

      await onConfirm(payload);
    } catch (err: any) {
      console.error("Booking failed:", err);
      setError(err?.message || "An error occurred during reservation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop background overlay */}
        <div onClick={onClose} className="fixed inset-0 bg-slate-950/85 backdrop-blur-md transition-opacity" aria-hidden="true" />

        {/* Trick to center the modal contents */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal panel card */}
        <div className="inline-block align-bottom bg-slate-900 rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full border border-slate-800 text-white animate-fade-in">
          
          {/* Header */}
          <div className="bg-slate-950/50 px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-xl font-black uppercase tracking-tight text-white" id="modal-title">
              Stay Reservation
            </h3>
            <button
              id="modal-close-btn"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-850 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Modal Body */}
            <div className="p-6 md:p-8 space-y-6">
              
              {/* Hotel Summary Snapshot */}
              <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest block">Selected Target</span>
                  <span className="text-base font-black text-white line-clamp-1 uppercase font-sans">{room.hotelName}</span>
                  <span className="text-xs text-slate-400 block mt-0.5 uppercase font-bold">{room.roomType} Stay</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest block">Valuation Total</span>
                  <span className="text-xl font-black text-white block">£{room.totalPrice.toFixed(2)}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5 font-bold uppercase tracking-wider">£{room.ratePerNight.toFixed(2)} / night</span>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-4">
                {/* Guest Name */}
                <div className="flex flex-col">
                  <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
                    Primary Guest Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
                    <input
                      id="guest-name-input"
                      type="text"
                      required
                      placeholder="e.g. Johnathan Smith"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Document Type */}
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
                      Identification Doc
                    </label>
                    <div className="relative">
                      <Landmark className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
                      <select
                        id="document-type-select"
                        value={documentType}
                        onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer uppercase tracking-wider"
                      >
                        <option value={DocumentType.Passport}>Passport</option>
                        <option value={DocumentType.NationalID}>National ID</option>
                      </select>
                    </div>
                  </div>

                  {/* Document Number */}
                  <div className="flex flex-col">
                    <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-wider">
                      Doc Number Ref
                    </label>
                    <div className="relative">
                      <FileDigit className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-500" />
                      <input
                        id="document-number-input"
                        type="text"
                        required
                        placeholder="e.g. GBR1009825"
                        value={documentNumber}
                        onChange={(e) => setDocumentNumber(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-700 uppercase"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Requirement Alert Banner */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-start gap-3 text-xs text-slate-300">
                <Shield className="w-4.5 h-4.5 text-indigo-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-black uppercase tracking-wider text-[10px] text-white">Document Compliance ({destination.toUpperCase()})</p>
                  <p className="text-slate-400 mt-1 font-medium leading-relaxed">
                    {isInternational 
                      ? "This is an international destination. A valid Passport document is strictly mandatory."
                      : "This is a domestic destination. Both Passport and National ID records are fully accepted."}
                  </p>
                </div>
              </div>

              {/* Error messages */}
              {error && (
                <div id="modal-error-banner" className="p-4 bg-rose-950/40 border border-rose-900/50 rounded-xl text-rose-200 text-xs font-semibold flex items-start gap-2.5 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-black uppercase tracking-[0.1em] text-[9px] text-rose-400">Strict Compliance Fail</h4>
                    <span className="mt-0.5 block font-bold">{error}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-950/50 px-6 py-5 flex items-center justify-end gap-4 border-t border-slate-800">
              <button
                id="modal-cancel-btn"
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-transparent text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest border border-slate-800 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="modal-reserve-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-white hover:text-slate-950 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-current" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Registering Booking...</span>
                  </>
                ) : (
                  <span>Execute Booking</span>
                )}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

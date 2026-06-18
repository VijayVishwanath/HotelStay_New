using HotelStay.Api.Models.Domain;
using HotelStay.Api.Models.Dtos;
using HotelStay.Api.Providers;
using HotelStay.Api.Repositories;
using HotelStay.Api.Validators;
using System.Globalization;

namespace HotelStay.Api.Services;

/// <summary>
/// Service for booking hotels and retrieving bookings
/// </summary>
public class BookingService
{
    private readonly IEnumerable<IHotelProvider> _providers;
    private readonly DocumentValidator _documentValidator;
    private readonly IBookingRepository _bookingRepository;
    private readonly ILogger<BookingService> _logger;

    public BookingService(
        IEnumerable<IHotelProvider> providers,
        DocumentValidator documentValidator,
        IBookingRepository bookingRepository,
        ILogger<BookingService> logger)
    {
        _providers = providers;
        _documentValidator = documentValidator;
        _bookingRepository = bookingRepository;
        _logger = logger;
    }

    /// <summary>
    /// Book a hotel with document validation
    /// </summary>
    public async Task<ReservationResponse> BookAsync(ReservationRequest request)
    {
        // Validate document type matches destination
        var docValidation = _documentValidator.Validate(
            request.Destination,
            request.GuestName,
            request.DocumentType,
            request.DocumentNumber);

        if (!docValidation.IsValid)
        {
            _logger.LogWarning(
                "Booking rejected: Document validation failed for {Destination}",
                request.Destination);
            throw new InvalidOperationException(docValidation.Errors.First());
        }

        try
        {
            // Find the provider
            var provider = _providers.FirstOrDefault(p => p.Name.Equals(request.ProviderId, StringComparison.OrdinalIgnoreCase));
            if (provider == null)
            {
                throw new ArgumentException($"Provider '{request.ProviderId}' not found");
            }

            // Parse dates checked by validator
            var checkInDate = DateTime.ParseExact(request.CheckIn.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture);
            var checkOutDate = DateTime.ParseExact(request.CheckOut.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture);

            // Call provider's BookAsync (HotelName maps to HotelId for provider purposes)
            var providerRequest = new ProviderBookingRequest(
                HotelId: request.HotelName,
                Destination: request.Destination,
                CheckIn: checkInDate,
                CheckOut: checkOutDate,
                RoomType: request.RoomType,
                PassengerName: request.GuestName,
                DocumentType: request.DocumentType,
                DocumentNumber: request.DocumentNumber
            );

            var providerBooking = await provider.BookAsync(providerRequest);

            if (!providerBooking.Success)
            {
                throw new InvalidOperationException("Provider booking failed");
            }

            // Generate booking reference (HS-XXXXXX)
            var reference = GenerateBookingReference();

            // Persist booking
            var booking = new Booking
            {
                Reference = reference,
                Provider = request.ProviderId,
                HotelId = request.HotelName,
                HotelName = request.HotelName,
                Destination = request.Destination,
                CheckIn = checkInDate,
                CheckOut = checkOutDate,
                RoomType = Enum.Parse<RoomType>(request.RoomType, ignoreCase: true),
                PassengerName = request.GuestName,
                DocumentType = request.DocumentType,
                DocumentNumber = request.DocumentNumber,
                TotalPrice = request.TotalPrice,
                Status = "Confirmed",
                CancellationPolicy = providerBooking.CancellationPolicy,
                CreatedAt = DateTime.UtcNow
            };

            await _bookingRepository.AddAsync(booking);

            _logger.LogInformation(
                "Booking created: {Reference} for {PassengerName} at {Provider}",
                reference,
                request.GuestName,
                request.ProviderId);

            // Return confirmation
            return new ReservationResponse(
                ReferenceNumber: reference,
                HotelName: request.HotelName,
                ProviderId: request.ProviderId,
                RoomType: request.RoomType,
                GuestName: request.GuestName,
                CheckIn: request.CheckIn,
                CheckOut: request.CheckOut,
                TotalPrice: request.TotalPrice,
                CancellationPolicy: providerBooking.CancellationPolicy,
                DocumentValidated: true,
                DocumentType: request.DocumentType,
                DocumentNumber: request.DocumentNumber,
                ReservedAt: booking.CreatedAt.ToString("o")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Booking failed for {PassengerName}", request.GuestName);
            throw;
        }
    }

    /// <summary>
    /// Get booking status by reference
    /// </summary>
    public async Task<ReservationResponse> GetBookingStatusAsync(string reference)
    {
        var booking = await _bookingRepository.GetByReferenceAsync(reference.Trim().ToUpperInvariant());
        if (booking == null)
        {
            throw new KeyNotFoundException($"Reservation with reference '{reference}' not found.");
        }

        return new ReservationResponse(
            ReferenceNumber: booking.Reference,
            HotelName: booking.HotelName,
            ProviderId: booking.Provider,
            RoomType: booking.RoomType.ToString(),
            GuestName: booking.PassengerName,
            CheckIn: booking.CheckIn.ToString("yyyy-MM-dd"),
            CheckOut: booking.CheckOut.ToString("yyyy-MM-dd"),
            TotalPrice: booking.TotalPrice,
            CancellationPolicy: booking.CancellationPolicy,
            DocumentValidated: true,
            DocumentType: booking.DocumentType,
            DocumentNumber: booking.DocumentNumber,
            ReservedAt: booking.CreatedAt.ToString("o")
        );
    }

    /// <summary>
    /// Generate booking reference in format HS-XXXXXX
    /// </summary>
    private string GenerateBookingReference()
    {
        const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        var random = new Random();
        var randomRef = new string(Enumerable.Repeat(chars, 6)
            .Select(s => s[random.Next(s.Length)]).ToArray());
        return $"HS-{randomRef}";
    }
}

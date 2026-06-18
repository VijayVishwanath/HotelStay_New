namespace HotelStay.Api.Providers;

/// <summary>
/// Provider-specific hotel result
/// </summary>
public record ProviderHotelResult(
    string Id,
    string HotelName,
    string RoomType,
    decimal PerNightRate,
    string CancellationPolicy,
    int? StarRating = null,
    List<string>? Amenities = null,
    bool Available = true
);

/// <summary>
/// Provider booking request
/// </summary>
public record ProviderBookingRequest(
    string HotelId,
    string Destination,
    DateTime CheckIn,
    DateTime CheckOut,
    string RoomType,
    string PassengerName,
    string DocumentType,
    string DocumentNumber
);

/// <summary>
/// Provider booking result
/// </summary>
public record ProviderBookingResult(
    bool Success,
    string BookingId,
    string CancellationPolicy
);

/// <summary>
/// Provider booking status
/// </summary>
public record ProviderBookingStatus(
    string Status,
    string Message
);

/// <summary>
/// Hotel provider abstraction
/// </summary>
public interface IHotelProvider
{
    /// <summary>
    /// Provider name (e.g., "PremierStays", "BudgetNests")
    /// </summary>
    string Name { get; }

    /// <summary>
    /// Search for hotels matching criteria
    /// </summary>
    Task<IEnumerable<ProviderHotelResult>> SearchAsync(
        string destination,
        DateTime checkIn,
        DateTime checkOut,
        string? roomType = null);

    /// <summary>
    /// Book a hotel
    /// </summary>
    Task<ProviderBookingResult> BookAsync(ProviderBookingRequest request);

    /// <summary>
    /// Get booking status
    /// </summary>
    Task<ProviderBookingStatus> GetBookingStatusAsync(string bookingReference);
}

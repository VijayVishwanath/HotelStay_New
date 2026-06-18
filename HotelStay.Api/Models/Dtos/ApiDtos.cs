namespace HotelStay.Api.Models.Dtos;

/// <summary>
/// DTO representing a raw hotel search request query parameters
/// </summary>
public record SearchRequest(
    string? Destination,
    string? CheckIn,
    string? CheckOut,
    string? RoomType = null
);

/// <summary>
/// DTO representing a normalized hotel room from search results
/// </summary>
public record HotelRoom(
    string Id,
    string HotelName,
    string ProviderId,
    string RoomType,
    decimal RatePerNight,
    decimal TotalPrice,
    string CancellationPolicy,
    List<string>? Amenities = null,
    int? StarRating = null,
    bool IsAvailable = true
);

/// <summary>
/// DTO for incoming reservation requests from client
/// </summary>
public record ReservationRequest(
    string Destination,
    string CheckIn,
    string CheckOut,
    string RoomType,
    decimal RatePerNight,
    decimal TotalPrice,
    string HotelName,
    string ProviderId,
    string GuestName,
    string DocumentType,
    string DocumentNumber
);

/// <summary>
/// DTO for reservation confirmation response and retrieval lookup
/// </summary>
public record ReservationResponse(
    string ReferenceNumber,
    string HotelName,
    string ProviderId,
    string RoomType,
    string GuestName,
    string CheckIn,
    string CheckOut,
    decimal TotalPrice,
    string CancellationPolicy,
    bool DocumentValidated,
    string DocumentType,
    string DocumentNumber,
    string ReservedAt
);

/// <summary>
/// Unified error response DTO containing descriptive validation warnings
/// </summary>
public record ErrorResponse(
    string Error
);

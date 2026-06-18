using HotelStay.Api.Models.Dtos;
using System.Globalization;

namespace HotelStay.Api.Validators;

/// <summary>
/// Validation result with errors
/// </summary>
public record ValidationResult(bool IsValid, List<string> Errors)
{
    public static ValidationResult Valid() => new(true, new List<string>());
    public static ValidationResult Invalid(params string[] errors) => new(false, errors.ToList());
}

/// <summary>
/// Validates search requests matching the JS validator business rules
/// </summary>
public class SearchRequestValidator
{
    private readonly DestinationRegistry _registry;

    public SearchRequestValidator(DestinationRegistry registry)
    {
        _registry = registry;
    }

    /// <summary>
    /// Validate search request
    /// </summary>
    public ValidationResult Validate(SearchRequest request)
    {
        // 1. Destination checks
        if (string.IsNullOrWhiteSpace(request.Destination))
        {
            return ValidationResult.Invalid("Destination city is required.");
        }

        var normalizedDest = request.Destination.Trim();
        if (!_registry.IsDestinationSupported(normalizedDest))
        {
            return ValidationResult.Invalid($"Destination '{request.Destination}' is unsupported. Supported cities are: LONDON, MANCHESTER (Domestic) and PARIS, DELHI, NEW YORK (International).");
        }

        // 2. Date presence checks
        if (string.IsNullOrWhiteSpace(request.CheckIn) || string.IsNullOrWhiteSpace(request.CheckOut))
        {
            return ValidationResult.Invalid("Check-in and check-out dates are required.");
        }

        // 3. Date parsing checks
        if (!DateTime.TryParseExact(request.CheckIn.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var checkInDate))
        {
            return ValidationResult.Invalid("Invalid check-in date format. Use YYYY-MM-DD.");
        }

        if (!DateTime.TryParseExact(request.CheckOut.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var checkOutDate))
        {
            return ValidationResult.Invalid("Invalid check-out date format. Use YYYY-MM-DD.");
        }

        // 4. Check-out must be strictly after check-in
        if (checkOutDate <= checkInDate)
        {
            return ValidationResult.Invalid("Check-out date must be strictly after the check-in date.");
        }

        // 5. Room Type check
        if (!string.IsNullOrEmpty(request.RoomType))
        {
            if (request.RoomType != "Standard" && request.RoomType != "Deluxe" && request.RoomType != "Suite")
            {
                return ValidationResult.Invalid("Invalid roomType. Supported roomTypes are 'Standard', 'Deluxe', or 'Suite'.");
            }
        }

        return ValidationResult.Valid();
    }
}

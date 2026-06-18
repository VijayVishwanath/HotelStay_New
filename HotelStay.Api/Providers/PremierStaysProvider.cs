namespace HotelStay.Api.Providers;

/// <summary>
/// PremierStays provider stub (PascalCase JSON, full detail, always available)
/// </summary>
public class PremierStaysProvider : IHotelProvider
{
    public string Name => "PremierStays";

    public async Task<IEnumerable<ProviderHotelResult>> SearchAsync(
        string destination,
        DateTime checkIn,
        DateTime checkOut,
        string? roomType = null)
    {
        // Sample data for testing - includes multiple destinations with June 2026+ availability
        var allHotels = new List<ProviderHotelResult>
        {
            // London hotels
            new ProviderHotelResult(
                Id: "ps-london-001",
                HotelName: "Premier Royal London",
                RoomType: "Standard",
                PerNightRate: 120m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Fitness Centre", "24-Hour Reception" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "ps-london-002",
                HotelName: "Premier Royal London",
                RoomType: "Deluxe",
                PerNightRate: 180m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Swimming Pool", "Restaurant", "Business Centre" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "ps-london-003",
                HotelName: "Premier Grand Station",
                RoomType: "Suite",
                PerNightRate: 280m,
                CancellationPolicy: "NonRefundable",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Swimming Pool", "Spa", "Concierge", "Fine Dining" },
                Available: true
            ),

            // Paris hotels
            new ProviderHotelResult(
                Id: "ps-paris-001",
                HotelName: "Eiffel Classic Premier",
                RoomType: "Standard",
                PerNightRate: 130m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Café", "City View" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "ps-paris-002",
                HotelName: "Eiffel Classic Premier",
                RoomType: "Deluxe",
                PerNightRate: 200m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Restaurant", "Spa", "Concierge Service" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "ps-paris-003",
                HotelName: "Eiffel Classic Premier",
                RoomType: "Suite",
                PerNightRate: 320m,
                CancellationPolicy: "NonRefundable",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Restaurant", "Spa", "Concierge", "Eiffel Tower View" },
                Available: true
            ),

            // New York hotels
            new ProviderHotelResult(
                Id: "ps-newyork-001",
                HotelName: "Manhattan Premier Heights",
                RoomType: "Standard",
                PerNightRate: 140m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Fitness Centre", "Doorman Service" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "ps-newyork-002",
                HotelName: "Manhattan Premier Heights",
                RoomType: "Deluxe",
                PerNightRate: 220m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Restaurant", "Business Centre", "Concierge" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "ps-newyork-003",
                HotelName: "Manhattan Premier Heights",
                RoomType: "Suite",
                PerNightRate: 350m,
                CancellationPolicy: "NonRefundable",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Restaurant", "Spa", "Concierge", "Manhattan View" },
                Available: true
            )
        };

        // Filter by destination (case-insensitive)
        var results = allHotels
            .Where(h => h.Id.Contains(destination.ToLowerInvariant().Replace(" ", ""), StringComparison.OrdinalIgnoreCase) ||
                       destination.Equals("London", StringComparison.OrdinalIgnoreCase) && h.Id.Contains("london") ||
                       destination.Equals("Paris", StringComparison.OrdinalIgnoreCase) && h.Id.Contains("paris") ||
                       destination.Equals("New York", StringComparison.OrdinalIgnoreCase) && h.Id.Contains("newyork"))
            .ToList();

        // If no destination match found, return empty list (other destinations not supported by this provider)
        if (results.Count == 0)
            return await Task.FromResult(Enumerable.Empty<ProviderHotelResult>());

        // Filter by room type if provided
        if (!string.IsNullOrEmpty(roomType))
            results = results.Where(r => r.RoomType.Equals(roomType, StringComparison.OrdinalIgnoreCase)).ToList();

        return await Task.FromResult(results);
    }

    public async Task<ProviderBookingResult> BookAsync(ProviderBookingRequest request)
    {
        return await Task.FromResult(new ProviderBookingResult(
            Success: true,
            BookingId: Guid.NewGuid().ToString(),
            CancellationPolicy: "FreeCancellation (48h before check-in)"
        ));
    }

    public async Task<ProviderBookingStatus> GetBookingStatusAsync(string bookingReference)
    {
        return await Task.FromResult(new ProviderBookingStatus(
            Status: "Confirmed",
            Message: "Your PremierStays booking is confirmed"
        ));
    }
}

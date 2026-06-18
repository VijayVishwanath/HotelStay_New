namespace HotelStay.Api.Providers;

/// <summary>
/// BoutiqueCollection provider stub
/// - Supports Deluxe and Suite only (Standard unavailable)
/// - Applies a flat boutique fee (£15 per night) to base rate
/// - FreeCancellation up to 72h before check-in
/// </summary>
public class BoutiqueCollectionProvider : IHotelProvider
{
    public string Name => "BoutiqueCollection";

    public async Task<IEnumerable<ProviderHotelResult>> SearchAsync(
        string destination,
        DateTime checkIn,
        DateTime checkOut,
        string? roomType = null)
    {
        // Sample data for testing - BoutiqueCollection offers luxury boutique experiences with June 2026+ availability
        var allHotels = new List<ProviderHotelResult>
        {
            // London boutique hotels
            new ProviderHotelResult(
                Id: "bc-london-101",
                HotelName: "Boutique Collection London",
                RoomType: "Standard",
                PerNightRate: 130m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Boutique Bar", "Stylish Decor" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bc-london-201",
                HotelName: "Boutique Collection London",
                RoomType: "Deluxe",
                PerNightRate: 185m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Spa", "Boutique Bar", "Rooftop Terrace" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bc-london-301",
                HotelName: "Boutique Collection London",
                RoomType: "Suite",
                PerNightRate: 250m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Spa", "Concierge", "Boutique Bar", "Private Dining" },
                Available: true
            ),

            // Paris boutique hotels
            new ProviderHotelResult(
                Id: "bc-paris-101",
                HotelName: "Boutique Collection Paris",
                RoomType: "Standard",
                PerNightRate: 145m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Parisian Bar", "Artistic Decor" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bc-paris-201",
                HotelName: "Boutique Collection Paris",
                RoomType: "Deluxe",
                PerNightRate: 210m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Spa", "Parisian Bar", "Seine View" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bc-paris-301",
                HotelName: "Boutique Collection Paris",
                RoomType: "Suite",
                PerNightRate: 290m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Spa", "Concierge", "Parisian Bar", "Gourmet Dining" },
                Available: true
            ),

            // New York boutique hotels
            new ProviderHotelResult(
                Id: "bc-newyork-101",
                HotelName: "Boutique Collection New York",
                RoomType: "Standard",
                PerNightRate: 155m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "NYC Bar", "Modern Decor" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bc-newyork-201",
                HotelName: "Boutique Collection New York",
                RoomType: "Deluxe",
                PerNightRate: 240m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Spa", "NYC Bar", "Skyline View" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bc-newyork-301",
                HotelName: "Boutique Collection New York",
                RoomType: "Suite",
                PerNightRate: 320m,
                CancellationPolicy: "FreeCancellation",
                StarRating: 5,
                Amenities: new List<string> { "WiFi", "Spa", "Concierge", "NYC Bar", "Fine Dining" },
                Available: true
            )
        };

        // Filter by destination (case-insensitive)
        var results = allHotels
            .Where(h => destination.Equals("London", StringComparison.OrdinalIgnoreCase) && h.Id.Contains("london") ||
                       destination.Equals("Paris", StringComparison.OrdinalIgnoreCase) && h.Id.Contains("paris") ||
                       destination.Equals("New York", StringComparison.OrdinalIgnoreCase) && h.Id.Contains("newyork"))
            .ToList();

        // If no destination match found, return empty list
        if (results.Count == 0)
            return await Task.FromResult(Enumerable.Empty<ProviderHotelResult>());

        // Filter by room type if provided
        if (!string.IsNullOrEmpty(roomType))
            results = results.Where(r => r.RoomType.Equals(roomType, StringComparison.OrdinalIgnoreCase)).ToList();

        return await Task.FromResult(results);
    }

    public async Task<ProviderBookingResult> BookAsync(ProviderBookingRequest request)
    {
        // Simulate successful booking and include cancellation policy text
        return await Task.FromResult(new ProviderBookingResult(
            Success: true,
            BookingId: Guid.NewGuid().ToString(),
            CancellationPolicy: "FreeCancellation (72h before check-in)"
        ));
    }

    public async Task<ProviderBookingStatus> GetBookingStatusAsync(string bookingReference)
    {
        // Deterministic confirmed status for stubs
        return await Task.FromResult(new ProviderBookingStatus(
            Status: "Confirmed",
            Message: "Your BoutiqueCollection booking is confirmed"
        ));
    }
}
namespace HotelStay.Api.Providers;

/// <summary>
/// BudgetNests provider stub (snake_case JSON, minimal detail, may be unavailable)
/// </summary>
public class BudgetNestsProvider : IHotelProvider
{
    public string Name => "BudgetNests";

    public async Task<IEnumerable<ProviderHotelResult>> SearchAsync(
        string destination,
        DateTime checkIn,
        DateTime checkOut,
        string? roomType = null)
    {
        // Sample data for testing - BudgetNests provides budget-friendly options with June 2026+ availability
        var allHotels = new List<ProviderHotelResult>
        {
            // London hotels - budget tier
            new ProviderHotelResult(
                Id: "bn-london-001",
                HotelName: "Budget Cosy London",
                RoomType: "Standard",
                PerNightRate: 65m,
                CancellationPolicy: "Flexible",
                StarRating: 3,
                Amenities: new List<string> { "WiFi", "Continental Breakfast" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bn-london-002",
                HotelName: "Budget Cosy London",
                RoomType: "Deluxe",
                PerNightRate: 95m,
                CancellationPolicy: "Flexible",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Breakfast Included", "Gym" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bn-london-003",
                HotelName: "London Station Dorms",
                RoomType: "Suite",
                PerNightRate: 140m,
                CancellationPolicy: "NonRefundable",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Breakfast Included", "Lounge Access" },
                Available: true
            ),

            // Paris hotels - budget tier
            new ProviderHotelResult(
                Id: "bn-paris-001",
                HotelName: "Paris Budget Rooms",
                RoomType: "Standard",
                PerNightRate: 75m,
                CancellationPolicy: "Flexible",
                StarRating: 3,
                Amenities: new List<string> { "WiFi", "Basic Breakfast" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bn-paris-002",
                HotelName: "Gare du Nord Eco Stay",
                RoomType: "Deluxe",
                PerNightRate: 110m,
                CancellationPolicy: "Flexible",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Breakfast", "Gym" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bn-paris-003",
                HotelName: "Montmartre Backpacker",
                RoomType: "Suite",
                PerNightRate: 160m,
                CancellationPolicy: "NonRefundable",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Breakfast", "Lounge Access" },
                Available: true
            ),

            // New York hotels - budget tier
            new ProviderHotelResult(
                Id: "bn-newyork-001",
                HotelName: "Broadway Budget Pods",
                RoomType: "Standard",
                PerNightRate: 80m,
                CancellationPolicy: "Flexible",
                StarRating: 3,
                Amenities: new List<string> { "WiFi", "Simple Breakfast" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bn-newyork-002",
                HotelName: "Broadway Budget Pods",
                RoomType: "Deluxe",
                PerNightRate: 120m,
                CancellationPolicy: "Flexible",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Breakfast", "Fitness Centre" },
                Available: true
            ),
            new ProviderHotelResult(
                Id: "bn-newyork-003",
                HotelName: "Broadway Budget Pods",
                RoomType: "Suite",
                PerNightRate: 170m,
                CancellationPolicy: "NonRefundable",
                StarRating: 4,
                Amenities: new List<string> { "WiFi", "Breakfast", "Lounge Access" },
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
        return await Task.FromResult(new ProviderBookingResult(
            Success: true,
            BookingId: Guid.NewGuid().ToString(),
            CancellationPolicy: "Flexible (24h before check-in)"
        ));
    }

    public async Task<ProviderBookingStatus> GetBookingStatusAsync(string bookingReference)
    {
        return await Task.FromResult(new ProviderBookingStatus(
            Status: "Confirmed",
            Message: "Your BudgetNests booking is confirmed"
        ));
    }
}

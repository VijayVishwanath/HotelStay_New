using HotelStay.Api.Models.Dtos;
using HotelStay.Api.Models.Domain;
using HotelStay.Api.Providers;

namespace HotelStay.Api.Services;

/// <summary>
/// Normalizes provider-specific results to the unified HotelRoom schema
/// </summary>
public class ProviderResultNormalizer
{
    /// <summary>
    /// Normalize provider results to unified schema
    /// </summary>
    public IEnumerable<HotelRoom> Normalize(
        IEnumerable<ProviderHotelResult> providerResults,
        string providerName)
    {
        return providerResults.Select(pr => new HotelRoom(
            Id: pr.Id,
            HotelName: pr.HotelName,
            ProviderId: providerName,
            RoomType: ValidateAndNormalizeRoomType(pr.RoomType),
            RatePerNight: pr.PerNightRate,
            TotalPrice: 0m, // Will be calculated in the search service
            CancellationPolicy: NormalizeCancellationPolicy(pr.CancellationPolicy, providerName),
            Amenities: pr.Amenities,
            StarRating: pr.StarRating,
            IsAvailable: pr.Available
        ));
    }

    /// <summary>
    /// Validate and normalize room type string
    /// </summary>
    private string ValidateAndNormalizeRoomType(string rawRoomType)
    {
        if (string.IsNullOrWhiteSpace(rawRoomType))
            throw new InvalidOperationException("Room type cannot be null or empty");

        var normalized = rawRoomType.Trim();

        if (!Enum.TryParse<RoomType>(normalized, ignoreCase: true, out _))
            throw new InvalidOperationException($"Unknown room type: {rawRoomType}");

        return normalized switch
        {
            var s when s.Equals("Standard", StringComparison.OrdinalIgnoreCase) => "Standard",
            var s when s.Equals("Deluxe", StringComparison.OrdinalIgnoreCase) => "Deluxe",
            var s when s.Equals("Suite", StringComparison.OrdinalIgnoreCase) => "Suite",
            _ => throw new InvalidOperationException($"Unknown room type: {rawRoomType}")
        };
    }

    /// <summary>
    /// Normalize cancellation policy with provider context
    /// </summary>
    private string NormalizeCancellationPolicy(string policy, string provider)
    {
        return (provider, policy) switch
        {
            ("PremierStays", "FreeCancellation") => "FreeCancellation up to 48h before check-in",
            ("PremierStays", "NonRefundable") => "NonRefundable",
            ("BudgetNests", "Flexible") => "Flexible up to 24h before check-in",
            ("BudgetNests", "NonRefundable") => "NonRefundable",
            ("BoutiqueCollection", "FreeCancellation") => "FreeCancellation (72h before check-in)",
            ("BoutiqueCollection", "NonRefundable") => "NonRefundable",
            _ => policy
        };
    }
}

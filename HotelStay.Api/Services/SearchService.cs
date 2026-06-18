using HotelStay.Api.Models.Dtos;
using HotelStay.Api.Providers;
using HotelStay.Api.Validators;
using System.Globalization;

namespace HotelStay.Api.Services;

/// <summary>
/// Service for searching hotels across multiple providers
/// </summary>
public class SearchService
{
    private readonly IEnumerable<IHotelProvider> _providers;
    private readonly ProviderResultNormalizer _normalizer;
    private readonly SearchRequestValidator _validator;
    private readonly ILogger<SearchService> _logger;

    public SearchService(
        IEnumerable<IHotelProvider> providers,
        ProviderResultNormalizer normalizer,
        SearchRequestValidator validator,
        ILogger<SearchService> logger)
    {
        _providers = providers;
        _normalizer = normalizer;
        _validator = validator;
        _logger = logger;
    }

    /// <summary>
    /// Search for hotels matching criteria, returning flat list of available HotelRoom DTOs
    /// </summary>
    public async Task<IEnumerable<HotelRoom>> SearchAsync(SearchRequest request)
    {
        // Validate request
        var validation = _validator.Validate(request);
        if (!validation.IsValid)
        {
            throw new ArgumentException(string.Join("; ", validation.Errors));
        }

        try
        {
            // Parse dates checked by validator
            var checkInDate = DateTime.ParseExact(request.CheckIn!.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture);
            var checkOutDate = DateTime.ParseExact(request.CheckOut!.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture);
            var nightCount = Math.Max(1, (checkOutDate - checkInDate).Days);

            // Query all providers in parallel
            var providerTasks = _providers.Select(p =>
                p.SearchAsync(request.Destination!.Trim(), checkInDate, checkOutDate, request.RoomType)
                    .ContinueWith(t => (
                        Provider: p, 
                        Results: t.IsCompletedSuccessfully ? t.Result : Enumerable.Empty<ProviderHotelResult>()
                    ))
            ).ToList();

            var providerResults = await Task.WhenAll(providerTasks);

            // Normalize and aggregate results
            var normalizedResults = new List<HotelRoom>();
            foreach (var (provider, results) in providerResults)
            {
                var normalized = _normalizer.Normalize(results, provider.Name);
                normalizedResults.AddRange(normalized);
            }

            // Filter out unavailable results
            var availableResults = normalizedResults.Where(r => r.IsAvailable).ToList();

            // Calculate total stay price
            availableResults = availableResults.Select(r => 
                r with { TotalPrice = r.RatePerNight * nightCount }
            ).ToList();

            _logger.LogInformation(
                "Search completed for {Destination}: {Count} available results found",
                request.Destination,
                availableResults.Count);

            return availableResults;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Search failed for destination {Destination}", request.Destination);
            throw;
        }
    }
}

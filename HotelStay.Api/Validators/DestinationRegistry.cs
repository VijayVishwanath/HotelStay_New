using HotelStay.Api.Models.Domain;

namespace HotelStay.Api.Validators;

/// <summary>
/// Destination registry for classifying domestic and international destinations
/// </summary>
public class DestinationRegistry
{
    private static readonly string[] DomesticDestinations = new[] 
    { 
        "London", 
        "Manchester" 
    };

    private static readonly string[] InternationalDestinations = new[] 
    { 
        "Paris", 
        "Delhi", 
        "New York" 
    };

    /// <summary>
    /// Classify a destination as domestic or international
    /// </summary>
    public DestinationType ClassifyDestination(string destination)
    {
        if (string.IsNullOrWhiteSpace(destination))
            return DestinationType.Unknown;

        if (DomesticDestinations.Contains(destination, StringComparer.OrdinalIgnoreCase))
            return DestinationType.Domestic;

        if (InternationalDestinations.Contains(destination, StringComparer.OrdinalIgnoreCase))
            return DestinationType.International;

        return DestinationType.Unknown;
    }

    /// <summary>
    /// Get all supported destinations
    /// </summary>
    public IEnumerable<string> GetAllDestinations()
    {
        return DomesticDestinations.Concat(InternationalDestinations);
    }

    /// <summary>
    /// Check if destination is supported
    /// </summary>
    public bool IsDestinationSupported(string destination)
    {
        return ClassifyDestination(destination) != DestinationType.Unknown;
    }
}

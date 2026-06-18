using HotelStay.Api.Models.Domain;

namespace HotelStay.Api.Validators;

/// <summary>
/// Validates document types for booking requests based on destination requirements
/// </summary>
public class DocumentValidator
{
    private readonly DestinationRegistry _registry;

    public DocumentValidator(DestinationRegistry registry)
    {
        _registry = registry;
    }

    /// <summary>
    /// Validate document type and guest information for a destination
    /// </summary>
    public ValidationResult Validate(
        string? destination,
        string? guestName,
        string? documentTypeString,
        string? documentNumber)
    {
        if (string.IsNullOrWhiteSpace(destination))
        {
            return ValidationResult.Invalid("Destination is required for reservation.");
        }

        if (string.IsNullOrWhiteSpace(guestName))
        {
            return ValidationResult.Invalid("Guest name is required.");
        }

        if (string.IsNullOrWhiteSpace(documentTypeString))
        {
            return ValidationResult.Invalid("Document type is required.");
        }

        if (string.IsNullOrWhiteSpace(documentNumber))
        {
            return ValidationResult.Invalid("Document number is required.");
        }

        // Parse document type (handles case-insensitive match for Passport and NationalID)
        if (!Enum.TryParse<DocumentType>(documentTypeString, ignoreCase: true, out var docType))
        {
            return ValidationResult.Invalid("Invalid document type. Must be 'Passport' or 'NationalID'.");
        }

        // Classify destination
        var classification = _registry.ClassifyDestination(destination.Trim());

        // Validate based on destination type
        if (classification == DestinationType.International)
        {
            if (docType != DocumentType.Passport)
            {
                return ValidationResult.Invalid($"For International destinations like {destination}, a Passport is strictly required.");
            }
        }
        else if (classification == DestinationType.Domestic)
        {
            if (docType != DocumentType.Passport && docType != DocumentType.NationalId)
            {
                return ValidationResult.Invalid($"For Domestic destinations like {destination}, either National ID or Passport is required.");
            }
        }
        else
        {
            return ValidationResult.Invalid($"Unknown destination: {destination}");
        }

        // Document number length check
        if (documentNumber.Trim().Length < 5)
        {
            return ValidationResult.Invalid("The document number must be at least 5 alphanumeric characters.");
        }

        return ValidationResult.Valid();
    }
}

namespace HotelStay.Api.Validators;

/// <summary>
/// Validation result containing success state and error messages
/// </summary>
public class ValidationResults
{
    public bool IsValid { get; set; }
    public List<string> Errors { get; set; } = new();

    public static ValidationResults Valid() => new() { IsValid = true };

    public static ValidationResults Invalid(params string[] errors) 
        => new() { IsValid = false, Errors = errors.ToList() };
}

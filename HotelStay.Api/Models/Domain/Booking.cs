namespace HotelStay.Api.Models.Domain;

/// <summary>
/// Persisted booking entity
/// </summary>
public class Booking
{
    public int Id { get; set; }
    public string Reference { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty;
    public string HotelId { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public DateTime CheckIn { get; set; }
    public DateTime CheckOut { get; set; }
    public RoomType RoomType { get; set; }
    public string PassengerName { get; set; } = string.Empty;
    public string HotelName { get; set; } = string.Empty;
    public string DocumentType { get; set; } = string.Empty;
    public string DocumentNumber { get; set; } = string.Empty;
    public decimal TotalPrice { get; set; }
    public string Status { get; set; } = string.Empty;
    public string CancellationPolicy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

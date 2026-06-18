namespace HotelStay.Api.Repositories;

using HotelStay.Api.Models.Domain;

/// <summary>
/// Booking repository interface
/// </summary>
public interface IBookingRepository
{
    Task<Booking?> GetByReferenceAsync(string reference);
    Task AddAsync(Booking booking);
}

/// <summary>
/// In-memory booking repository for demo purposes
/// </summary>
public class InMemoryBookingRepository : IBookingRepository
{
    // In-memory storage
    private static readonly Dictionary<string, Booking> _bookings = new();
    private static int _idCounter = 1;

    public Task<Booking?> GetByReferenceAsync(string reference)
    {
        var booking = _bookings.Values.FirstOrDefault(b => b.Reference == reference);
        return Task.FromResult(booking);
    }

    public Task AddAsync(Booking booking)
    {
        booking.Id = _idCounter++;
        _bookings[booking.Reference] = booking;
        return Task.CompletedTask;
    }
}

using HotelStay.Api.Models.Dtos;
using HotelStay.Api.Providers;
using HotelStay.Api.Repositories;
using HotelStay.Api.Services;
using HotelStay.Api.Validators;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Enable CORS for frontend integration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Register providers (multicast - all registered providers returned for IEnumerable<IHotelProvider>)
builder.Services.AddScoped<IHotelProvider, PremierStaysProvider>();
builder.Services.AddScoped<IHotelProvider, BudgetNestsProvider>();
builder.Services.AddScoped<IHotelProvider, BoutiqueCollectionProvider>(); // <-- Third provider registration

// Register services
builder.Services.AddScoped<SearchService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<ProviderResultNormalizer>();

// Register validators
builder.Services.AddSingleton<DestinationRegistry>();
builder.Services.AddScoped<SearchRequestValidator>();
builder.Services.AddScoped<DocumentValidator>();

// Register repository (Singleton for in-memory persistence)
builder.Services.AddSingleton<IBookingRepository, InMemoryBookingRepository>();

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "HotelStay API v1");
        c.RoutePrefix = string.Empty; // Make Swagger UI the root
    });
}

app.UseCors("AllowAll");

// ============================================================
// MINIMAL API ENDPOINTS (Supports both /api prefix and root prefix)
// ============================================================

// Search routes
app.MapGet("/api/hotels/search", SearchHotels)
    .WithName("SearchHotelsApi")
    .Produces<IEnumerable<HotelRoom>>(StatusCodes.Status200OK)
    .Produces<ErrorResponse>(StatusCodes.Status400BadRequest);

app.MapGet("/hotels/search", SearchHotels)
    .WithName("SearchHotelsRoot")
    .Produces<IEnumerable<HotelRoom>>(StatusCodes.Status200OK)
    .Produces<ErrorResponse>(StatusCodes.Status400BadRequest);

// Reserve routes
app.MapPost("/api/hotels/reserve", ReserveHotel)
    .WithName("ReserveHotelApi")
    .Produces<ReservationResponse>(StatusCodes.Status201Created)
    .Produces<ErrorResponse>(StatusCodes.Status400BadRequest)
    .Produces<ErrorResponse>(StatusCodes.Status422UnprocessableEntity);

app.MapPost("/hotels/reserve", ReserveHotel)
    .WithName("ReserveHotelRoot")
    .Produces<ReservationResponse>(StatusCodes.Status201Created)
    .Produces<ErrorResponse>(StatusCodes.Status400BadRequest)
    .Produces<ErrorResponse>(StatusCodes.Status422UnprocessableEntity);

// Reservation status lookup routes
app.MapGet("/api/hotels/reservation/{reference}", GetReservation)
    .WithName("GetReservationApi")
    .Produces<ReservationResponse>(StatusCodes.Status200OK)
    .Produces<ErrorResponse>(StatusCodes.Status404NotFound);

app.MapGet("/hotels/reservation/{reference}", GetReservation)
    .WithName("GetReservationRoot")
    .Produces<ReservationResponse>(StatusCodes.Status200OK)
    .Produces<ErrorResponse>(StatusCodes.Status404NotFound);

app.Run();

// ============================================================
// ENDPOINT IMPLEMENTATIONS
// ============================================================

/// <summary>
/// Search endpoint handler
/// </summary>
async Task<IResult> SearchHotels(
    string? destination,
    string? checkIn,
    string? checkOut,
    string? roomType,
    SearchService searchService)
{
    try
    {
        var request = new SearchRequest(destination, checkIn, checkOut, roomType);
        var results = await searchService.SearchAsync(request);
        return Results.Ok(results);
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(new ErrorResponse(ex.Message));
    }
    catch (Exception)
    {
        return Results.StatusCode(500);
    }
}

/// <summary>
/// Booking reservation endpoint handler
/// </summary>
async Task<IResult> ReserveHotel(
    ReservationRequest request,
    BookingService bookingService)
{
    try
    {
        var response = await bookingService.BookAsync(request);
        return Results.Json(response, statusCode: 201); // 201 Created as per mock server
    }
    catch (InvalidOperationException ex)
    {
        // Document validation rules mismatch: returns 422 Unprocessable Entity
        return Results.UnprocessableEntity(new ErrorResponse(ex.Message));
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(new ErrorResponse(ex.Message));
    }
    catch (Exception)
    {
        return Results.StatusCode(500);
    }
}

/// <summary>
/// Booking retrieval status endpoint handler
/// </summary>
async Task<IResult> GetReservation(
    string reference,
    BookingService bookingService)
{
    try
    {
        var response = await bookingService.GetBookingStatusAsync(reference);
        return Results.Ok(response);
    }
    catch (KeyNotFoundException ex)
    {
        return Results.NotFound(new ErrorResponse(ex.Message));
    }
    catch (Exception)
    {
        return Results.StatusCode(500);
    }
}

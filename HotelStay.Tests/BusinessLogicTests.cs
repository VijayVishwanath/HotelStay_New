using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using HotelStay.Api.Models.Domain;
using HotelStay.Api.Models.Dtos;
using HotelStay.Api.Providers;
using HotelStay.Api.Repositories;
using HotelStay.Api.Services;
using HotelStay.Api.Validators;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace HotelStay.Tests;

public class BusinessLogicTests
{
    private readonly ProviderResultNormalizer _normalizer;
    private readonly DestinationRegistry _destinationRegistry;
    private readonly DocumentValidator _documentValidator;
    private readonly SearchRequestValidator _searchRequestValidator;
    private readonly Mock<ILogger<SearchService>> _mockSearchLogger;
    private readonly Mock<ILogger<BookingService>> _mockBookingLogger;

    public BusinessLogicTests()
    {
        _normalizer = new ProviderResultNormalizer();
        _destinationRegistry = new DestinationRegistry();
        _documentValidator = new DocumentValidator(_destinationRegistry);
        _searchRequestValidator = new SearchRequestValidator(_destinationRegistry);
        _mockSearchLogger = new Mock<ILogger<SearchService>>();
        _mockBookingLogger = new Mock<ILogger<BookingService>>();
    }

    #region 1. Provider Normalization and Filtering

    [Fact]
    public void Normalizer_ShouldMapPascalAndSnakeCaseRoomTypesToStandardCasing()
    {
        // Arrange
        var rawResults = new List<ProviderHotelResult>
        {
            new("ps-01", "Premier Luxury London", "standard", 100m, "FreeCancellation"),
            new("ps-02", "Premier Luxury London", "deluxe", 150m, "FreeCancellation"),
            new("ps-03", "Premier Luxury London", "SUITE", 250m, "NonRefundable")
        };

        // Act
        var normalized = _normalizer.Normalize(rawResults, "PremierStays").ToList();

        // Assert
        Assert.Equal(3, normalized.Count);
        Assert.Equal("Standard", normalized[0].RoomType);
        Assert.Equal("Deluxe", normalized[1].RoomType);
        Assert.Equal("Suite", normalized[2].RoomType);
    }

    [Fact]
    public async Task SearchService_ShouldFilterOutUnavailableRooms()
    {
        // Arrange
        var mockProvider = new Mock<IHotelProvider>();
        mockProvider.Setup(p => p.Name).Returns("BudgetNests");
        mockProvider.Setup(p => p.SearchAsync(It.IsAny<string>(), It.IsAny<DateTime>(), It.IsAny<DateTime>(), It.IsAny<string>()))
            .ReturnsAsync(new List<ProviderHotelResult>
            {
                new("bn-01", "Budget Cosy London", "Standard", 50m, "Flexible", Available: true),
                new("bn-02", "London Station Dorms", "Standard", 30m, "NonRefundable", Available: false)
            });

        var searchService = new SearchService(
            new[] { mockProvider.Object },
            _normalizer,
            _searchRequestValidator,
            _mockSearchLogger.Object);

        var request = new SearchRequest("London", "2026-06-20", "2026-06-25", "Standard");

        // Act
        var results = (await searchService.SearchAsync(request)).ToList();

        // Assert
        Assert.Single(results);
        Assert.Equal("bn-01", results[0].Id);
        Assert.True(results[0].IsAvailable);
    }

    #endregion

    #region 2. Cancellation Policy Mapping

    [Theory]
    [InlineData("PremierStays", "FreeCancellation", "FreeCancellation up to 48h before check-in")]
    [InlineData("PremierStays", "NonRefundable", "NonRefundable")]
    [InlineData("BudgetNests", "Flexible", "Flexible up to 24h before check-in")]
    [InlineData("BudgetNests", "NonRefundable", "NonRefundable")]
    [InlineData("BoutiqueCollection", "FreeCancellation", "FreeCancellation (72h before check-in)")]
    [InlineData("BoutiqueCollection", "NonRefundable", "NonRefundable")]
    [InlineData("OtherProvider", "SomePolicy", "SomePolicy")]
    public void Normalizer_ShouldMapCancellationPoliciesCorrectly(string provider, string rawPolicy, string expectedPolicy)
    {
        // Arrange
        var rawResults = new List<ProviderHotelResult>
        {
            new("h-01", "Test Hotel", "Standard", 100m, rawPolicy)
        };

        // Act
        var normalized = _normalizer.Normalize(rawResults, provider).ToList();

        // Assert
        Assert.Equal(expectedPolicy, normalized[0].CancellationPolicy);
    }

    #endregion

    #region 3. Reservation Validation

    [Fact]
    public void DocumentValidator_ShouldAllowPassportOrNationalIdForDomesticCities()
    {
        // Domestic destination (London)
        var passportResult = _documentValidator.Validate("London", "John Doe", "Passport", "GB12345");
        var nationalIdResult = _documentValidator.Validate("London", "John Doe", "NationalID", "ID99887");

        Assert.True(passportResult.IsValid);
        Assert.True(nationalIdResult.IsValid);
    }

    [Fact]
    public void DocumentValidator_ShouldOnlyAllowPassportForInternationalCities()
    {
        // International destination (Paris)
        var passportResult = _documentValidator.Validate("Paris", "John Doe", "Passport", "FR12345");
        var nationalIdResult = _documentValidator.Validate("Paris", "John Doe", "NationalID", "ID99887");

        Assert.True(passportResult.IsValid);
        Assert.False(nationalIdResult.IsValid);
        Assert.Contains("strictly required", nationalIdResult.Errors.First());
    }

    [Fact]
    public void DocumentValidator_ShouldRejectDocumentNumberLessThanFiveCharacters()
    {
        var result = _documentValidator.Validate("London", "John Doe", "Passport", "123");

        Assert.False(result.IsValid);
        Assert.Contains("at least 5 alphanumeric characters", result.Errors.First());
    }

    #endregion

    #region 4. Service & Endpoint Integration Workflows

    [Fact]
    public async Task SearchService_ShouldCalculateTotalPriceBasedOnNights()
    {
        // Arrange
        var mockProvider = new Mock<IHotelProvider>();
        mockProvider.Setup(p => p.Name).Returns("PremierStays");
        mockProvider.Setup(p => p.SearchAsync(It.IsAny<string>(), It.IsAny<DateTime>(), It.IsAny<DateTime>(), It.IsAny<string>()))
            .ReturnsAsync(new List<ProviderHotelResult>
            {
                new("ps-01", "Premier Royal London", "Standard", 100m, "FreeCancellation")
            });

        var searchService = new SearchService(
            new[] { mockProvider.Object },
            _normalizer,
            _searchRequestValidator,
            _mockSearchLogger.Object);

        // 3-night stay
        var request = new SearchRequest("London", "2026-06-20", "2026-06-23", "Standard");

        // Act
        var results = (await searchService.SearchAsync(request)).ToList();

        // Assert
        Assert.Single(results);
        Assert.Equal(300m, results[0].TotalPrice); // 100 * 3 nights
    }

    [Fact]
    public async Task BookingService_ShouldRegisterBookingAndGenerateHSAlphanumericReference()
    {
        // Arrange
        var mockProvider = new Mock<IHotelProvider>();
        mockProvider.Setup(p => p.Name).Returns("PremierStays");
        mockProvider.Setup(p => p.BookAsync(It.IsAny<ProviderBookingRequest>()))
            .ReturnsAsync(new ProviderBookingResult(true, "provider-ref", "FreeCancellation up to 48h before check-in"));

        var repo = new InMemoryBookingRepository();
        var bookingService = new BookingService(
            new[] { mockProvider.Object },
            _documentValidator,
            repo,
            _mockBookingLogger.Object);

        var request = new ReservationRequest(
            Destination: "London",
            CheckIn: "2026-06-20",
            CheckOut: "2026-06-25",
            RoomType: "Standard",
            RatePerNight: 100m,
            TotalPrice: 500m,
            HotelName: "Premier Royal London",
            ProviderId: "PremierStays",
            GuestName: "Alice Smith",
            DocumentType: "Passport",
            DocumentNumber: "PASS998"
        );

        // Act
        var response = await bookingService.BookAsync(request);

        // Assert
        Assert.NotNull(response);
        Assert.StartsWith("HS-", response.ReferenceNumber);
        Assert.Equal(9, response.ReferenceNumber.Length); // "HS-" (3) + 6 alphanumeric (6) = 9
        Assert.True(response.DocumentValidated);

        // Verify stored in repo
        var stored = await repo.GetByReferenceAsync(response.ReferenceNumber);
        Assert.NotNull(stored);
        Assert.Equal("Alice Smith", stored.PassengerName);
        Assert.Equal("Premier Royal London", stored.HotelName);
        Assert.Equal("Passport", stored.DocumentType);
        Assert.Equal("PASS998", stored.DocumentNumber);
    }

    [Fact]
    public async Task BookingService_ShouldThrowExceptionOnInvalidDocumentRules()
    {
        // Arrange
        var mockProvider = new Mock<IHotelProvider>();
        var repo = new InMemoryBookingRepository();
        var bookingService = new BookingService(
            new[] { mockProvider.Object },
            _documentValidator,
            repo,
            _mockBookingLogger.Object);

        // Paris (International) but sending NationalID
        var request = new ReservationRequest(
            Destination: "Paris",
            CheckIn: "2026-06-20",
            CheckOut: "2026-06-25",
            RoomType: "Standard",
            RatePerNight: 100m,
            TotalPrice: 500m,
            HotelName: "Eiffel Classic Premier",
            ProviderId: "PremierStays",
            GuestName: "Alice Smith",
            DocumentType: "NationalID",
            DocumentNumber: "ID99887"
        );

        // Act & Assert
        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => bookingService.BookAsync(request));
        Assert.Contains("Passport is strictly required", ex.Message);
    }

    #endregion
}

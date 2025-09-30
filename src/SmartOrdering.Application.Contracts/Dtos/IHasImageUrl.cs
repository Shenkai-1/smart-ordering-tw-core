namespace SmartOrdering.Dtos;

public interface IHasImageUrl
{
    string? ImageUrl { get; set; }
}

public interface IHasBannerImageUrl
{
    string? MobileBannerImageUrl { get; set; }
    string? KioskBannerImageUrl { get; set; }
}
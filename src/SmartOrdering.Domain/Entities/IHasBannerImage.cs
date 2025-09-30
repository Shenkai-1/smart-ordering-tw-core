namespace SmartOrdering.Entities;

public interface IHasBannerImage
{
    string? KioskBannerImage { get; set; }
    string? MobileBannerImage { get; set; }
}
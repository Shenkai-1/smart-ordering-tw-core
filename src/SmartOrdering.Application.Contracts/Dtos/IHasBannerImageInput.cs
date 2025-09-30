using Microsoft.AspNetCore.Http;

namespace SmartOrdering.Dtos;

public interface IHasBannerImageInput
{
    IFormFile? MobileBannerImageFile { get; set; }
    IFormFile? KioskBannerImageFile { get; set; }
}
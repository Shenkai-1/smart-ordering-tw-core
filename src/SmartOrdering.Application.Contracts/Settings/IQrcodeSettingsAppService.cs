using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using SmartOrdering.Ui;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Settings;

public interface IQrcodeSettingsAppService : IApplicationService
{
    /// <summary>
    /// Get the Qrcode settings
    /// </summary>
    /// <returns></returns>
    Task<QrcodeSettingsDto> GetAsync();

    /// <summary>
    /// Update the Qrcode settings
    /// </summary>
    /// <param name="input"></param>
    /// <returns></returns>
    Task UpdateAsync(UpdateQrcodeSettingsDto input);
    
    /// <summary>
    /// Generate a sample QrCode
    /// </summary>
    /// <param name="text"></param>
    /// <returns></returns>
    Task<QrCodeDto> GenerateSampleAsync(string text);
}

public class QrcodeSettingsDto
{
    public bool IsUseLogo { get; set; } = false;
    public string? Logo { get; set; }
    public string? Color { get; set; } = "#000000";
    public int Type { get; set; } = 0;
    public string? MobileAppUrl { get; set; }
}

public class UpdateQrcodeSettingsDto 
{
    public bool IsUseLogo { get; set; } = false;
    public string? Color { get; set; } = "#000000";
    public int Type { get; set; } = 0;
    public string? MobileAppUrl { get; set; }
    public IFormFile? LogoFile { get; set; }
}
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Ui;

public interface IBannerAppService : IApplicationService
{
    /// <summary>
    /// Get random mobile banners. Default image count is 3.
    /// If the number of valid images is less than the count, return the valid images.
    /// </summary>
    /// <param name="count"></param>
    /// <returns></returns>
    Task<List<string>> GetMobileAsync(int? count = 3);

    /// <summary>
    /// Get random kiosk banners. Default image count is 3.
    /// If the number of valid images is less than the count, return the valid images.
    /// </summary>
    /// <param name="count"></param>
    /// <returns></returns>
    Task<List<string>> GetKioskAsync(int? count = 3);
}
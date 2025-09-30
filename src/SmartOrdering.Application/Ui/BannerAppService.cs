using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Options;
using SmartOrdering.Files;
using SmartOrdering.Promotions;
using SmartOrdering.VirtualAwards;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Ui;

/// <summary>
/// This class is used to define the BannerAppService.
/// Banner API is used to get random banners for mobile and kiosk.
/// </summary>
public class BannerAppService : ApplicationService, IBannerAppService
{
    // DI
    private readonly IPromotionRepository _promotionRepository;
    private readonly IVirtualAwardRepository _virtualAwardRepository;

    protected FileBlobOptions FileBlobOptions =>
        LazyServiceProvider.LazyGetRequiredService<IOptions<FileBlobOptions>>().Value;

    public BannerAppService(
        IPromotionRepository promotionRepository,
        IVirtualAwardRepository virtualAwardRepository)
    {
        _promotionRepository = promotionRepository;
        _virtualAwardRepository = virtualAwardRepository;
    }

    /// <summary>
    /// Get random mobile banners. Default image count is 3.
    /// If the number of valid images is less than the count, return the valid images.
    /// </summary>
    /// <param name="count"></param>
    /// <returns></returns>
    public async Task<List<string>> GetMobileAsync(int? count = 3)
    {
        if (count == null || count < 0)
        {
            count = 3;
        }

        var images = await GetRandomMobileBannersAsync(count.Value);

        return images
            .Where(i => !string.IsNullOrEmpty(i))
            .Select(image => FileBlobOptions.GetImageUrl(image!) ?? string.Empty)
            .Where(i => !string.IsNullOrEmpty(i))
            .ToList();
    }

    /// <summary>
    /// Get random kiosk banners. Default image count is 3.
    /// If the number of valid images is less than the count, return the valid images.
    /// </summary>
    /// <param name="count"></param>
    /// <returns></returns>
    public async Task<List<string>> GetKioskAsync(int? count = 3)
    {
        if (count == null || count < 0)
        {
            count = 3;
        }

        var images = await GetRandomKioskBannersAsync(count.Value);

        return images
            .Where(i => !string.IsNullOrEmpty(i))
            .Select(image => FileBlobOptions.GetImageUrl(image!) ?? string.Empty)
            .Where(i => !string.IsNullOrEmpty(i))
            .ToList();
    }

    private async Task<List<string>> GetRandomMobileBannersAsync(int count = 3)
    {
        // Get random banners from promotions and virtual awards with Status = Active and EndDate > DateTime.Now and StartDate < DateTime.Now

        var promotionQuery = await _promotionRepository.GetQueryableAsync();
        var virtualAwardQuery = await _virtualAwardRepository.GetQueryableAsync();

        var promotionBanners = from promotion in promotionQuery
            where promotion.Status == Status.Active &&
                  promotion.EndDate > DateTime.Now && promotion.StartDate < DateTime.Now &&
                  promotion.MobileBannerImage != null
            select promotion.MobileBannerImage;

        var virtualAwardBanners = from virtualAward in virtualAwardQuery
            where virtualAward.Status == Status.Active &&
                  virtualAward.EndDate > DateTime.Now && virtualAward.StartDate < DateTime.Now &&
                  virtualAward.MobileBannerImage != null
            select virtualAward.MobileBannerImage;

        var bannerQuery = promotionBanners
            .Concat(virtualAwardBanners)
            .OrderBy(x => Guid.NewGuid()).Take(count);

        var banners = await AsyncExecuter.ToListAsync(bannerQuery);

        return banners;
    }

    private async Task<List<string>> GetRandomKioskBannersAsync(int count = 3)
    {
        // Get random banners from promotions and virtual awards with Status = Active and EndDate > DateTime.Now and StartDate < DateTime.Now

        var promotionQuery = await _promotionRepository.GetQueryableAsync();
        var virtualAwardQuery = await _virtualAwardRepository.GetQueryableAsync();

        var promotionBanners = from promotion in promotionQuery
            where promotion.Status == Status.Active &&
                  promotion.EndDate > DateTime.Now && promotion.StartDate < DateTime.Now &&
                  promotion.KioskBannerImage != null
            select promotion.KioskBannerImage;

        var virtualAwardBanners = from virtualAward in virtualAwardQuery
            where virtualAward.Status == Status.Active &&
                  virtualAward.EndDate > DateTime.Now && virtualAward.StartDate < DateTime.Now &&
                  virtualAward.KioskBannerImage != null
            select virtualAward.KioskBannerImage;

        var bannerQuery = promotionBanners
            .Concat(virtualAwardBanners)
            .OrderBy(x => Guid.NewGuid()).Take(count);

        var banners = await AsyncExecuter.ToListAsync(bannerQuery);

        return banners;
    }
}
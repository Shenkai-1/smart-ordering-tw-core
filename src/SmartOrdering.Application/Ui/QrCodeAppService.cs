using System;
using System.IO;
using System.Threading.Tasks;
using Manh.QrCode;
using Manh.QrCode.Models;
using Microsoft.Extensions.Configuration;
using SkiaSharp;
using SmartOrdering.LuckyDraws;
using SmartOrdering.Members;
using SmartOrdering.OrderItems;
using SmartOrdering.Orders;
using SmartOrdering.Products;
using SmartOrdering.Promotions;
using SmartOrdering.Settings;
using SmartOrdering.Tables;
using SmartOrdering.VirtualAwards;
using SmartOrdering.Wallets;
using Volo.Abp.Application.Services;
using Volo.Abp.BlobStoring;
using Volo.Abp.SettingManagement;

namespace SmartOrdering.Ui;

/// <summary>
/// This is API for QrCode generation.
/// </summary>
public class QrCodeAppService : ApplicationService, IQrCodeAppService
{
    protected IOrderRepository OrderRepository =>
        LazyServiceProvider.LazyGetRequiredService<IOrderRepository>();
    
    protected IOrderItemRepository OrderItemRepository =>
        LazyServiceProvider.LazyGetRequiredService<IOrderItemRepository>();
    
    protected IProductRepository ProductRepository =>
        LazyServiceProvider.LazyGetRequiredService<IProductRepository>();
    
    protected IPromotionRepository PromotionRepository =>
        LazyServiceProvider.LazyGetRequiredService<IPromotionRepository>();
    
    protected IVirtualAwardRepository VirtualAwardRepository =>
        LazyServiceProvider.LazyGetRequiredService<IVirtualAwardRepository>();
    
    protected ITableRepository TableRepository =>
        LazyServiceProvider.LazyGetRequiredService<ITableRepository>();
    
    protected IMemberRepository MemberRepository =>
        LazyServiceProvider.LazyGetRequiredService<IMemberRepository>();
    
    protected IWalletRepository WalletRepository =>
        LazyServiceProvider.LazyGetRequiredService<IWalletRepository>();
    
    protected ILuckyDrawRepository LuckyDrawRepository =>
        LazyServiceProvider.LazyGetRequiredService<ILuckyDrawRepository>();
    
    protected IWinningDrawRepository WinningDrawRepository =>
        LazyServiceProvider.LazyGetRequiredService<IWinningDrawRepository>();
    
    protected ISettingManager SettingManager =>
        LazyServiceProvider.LazyGetRequiredService<ISettingManager>();
    protected IBlobContainer BlobContainer =>
        LazyServiceProvider.LazyGetRequiredService<IBlobContainer>();
        
    /// <summary>
    /// Generate QrCode by string content.
    /// </summary>
    /// <param name="content"></param>
    /// <returns></returns>
    /// <exception cref="NotImplementedException"></exception>
    public async Task<QrCodeDto> GenerateAsync(string content)
    {
        return await GenerateAnySkQrCode(content, 200, 200);
    }

    /// <summary>
    /// Generate QrCode for table with tableId and host url of mobile app.
    /// </summary>
    /// <param name="tableId"></param>
    /// <param name="host"></param>
    /// <returns></returns>
    /// <exception cref="Exception"></exception>
    public async Task<QrCodeDto> GenerateTableAsync(Guid tableId, string? host = null)  
    {
        // Validate if table exists
        var table = await TableRepository.GetAsync(tableId);
        
        if (table == null)
        {
            throw new Exception("Table not found");
        }
        
        if(string.IsNullOrEmpty(host))
        {
            var configuration = LazyServiceProvider.LazyGetRequiredService<IConfiguration>();
            host = configuration["App:MobileUrl"];
            if(string.IsNullOrEmpty(host))
            {
                throw new Exception("Mobile url not found");
            }
        }
        
        var content = $"{host}/?tableId={tableId}";
        
        return await GenerateAnySkQrCode(content, 200, 200);
    }

    public async Task<QrCodeDto> GenerateTopUpAsync(Guid memberId, decimal amount)
    {
        // Get member by Id
        var member = await MemberRepository.GetAsync(memberId);
        
        if (member == null)
        {
            throw new Exception("Member not found");
        }

        // var content = $"TOPUP|1015|1";
        var content = $"TOPUP|{memberId}|{amount}";
        
        return await GenerateAnySkQrCode(content, 200, 200);
    }

    public async Task<QrCodeDto> GenerateOrderStatusAsync(Guid orderId)
    {
        // Get order by Id
        var order = await OrderRepository.GetAsync(orderId);
        
        if (order == null)
        {
            throw new Exception("Order not found");
        }

        var content = $"ORDER|{orderId}|{order.Status}";
        
        return await GenerateAnySkQrCode(content, 200, 200);
    }

    public async Task<QrCodeDto> GeneratePromotionAsync(Guid orderId)
    {
        // Get order by Id
        var order = await OrderRepository.GetAsync(orderId);
        
        if (order == null)
        {
            throw new Exception("Order not found");
        }
        
        // check if this order has promotion
        if (order.PromotionId == null)
        {
            throw new Exception("Order does not have promotion");
        }
        
        // get promotion by order
        var promotion = await PromotionRepository.GetAsync(order.PromotionId.Value);
        
        if (promotion == null)
        {
            throw new Exception("Promotion not found");
        }
        
        // CLAIMFREE|10222|7022
        var content = $"CLAIMFREE|{orderId}|{promotion.FreeProductId}";
        
        return await GenerateAnySkQrCode(content, 200, 200);
    }

    public async Task<QrCodeDto> GenerateLuckyDrawAsync(Guid winningDrawId)
    {
        // Get winning draw by Id
        var winningDraw = await WinningDrawRepository.GetAsync(winningDrawId);
        
        if (winningDraw == null)
        {
            throw new Exception("Winning draw not found");
        }
        
        // CLAIMDRAW|5522|7022
        var content = $"CLAIMDRAW|{winningDrawId}|{winningDraw.WinningItemId}";
        
        return await GenerateAnySkQrCode(content, 200, 200);
    }
    
    /// <summary>
    /// This method is used to generate QrCode for the product.
    /// </summary>
    /// <param name="content"></param>
    /// <param name="width"></param>
    /// <param name="height"></param>
    /// <param name="type"></param>
    /// <returns></returns>
    /// <exception cref="ArgumentNullException"></exception>
    private async Task<QrCodeDto> GenerateAnySkQrCode(string content, int width, int height)
    {
        if (string.IsNullOrEmpty(content))
        {
            throw new ArgumentNullException(nameof(content));
        }
        
        var settings = new QrcodeSettingsDto()
        {
            IsUseLogo = Convert.ToBoolean(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.IsUseLogo)),
            Logo =  await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.Logo), 
            Color = await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.Color) ,
            Type = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.Type)),
            MobileAppUrl = await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.MobileAppUrl)
        };
        
        _ = SKColor.TryParse(settings.Color, out var skColor) ? skColor : SKColors.Black;
        var type = QrCodeType.Square;
        try
        {
            type = (QrCodeType) settings.Type;
        }
        catch
        {
            // ignored
        }
        SKBitmap? logo = null;
        if(settings.IsUseLogo && settings.Logo != null)
        {
            // var logoBytes = Convert.FromBase64String(settingDto.Logo);
            var logoBlobBytes = await BlobContainer.GetAllBytesOrNullAsync(settings.Logo);
            if (logoBlobBytes == null)
            {
                // throw new UserFriendlyException("Logo not found");
            }
            else
            {
                logo = SKBitmap.Decode(logoBlobBytes);
            }
        }
        
        
        var stream = SkQrCodeUtil.GenerateQrCode(
            content, type, width, height, 
            darkColor: skColor,
            lightColor: SKColors.Transparent,
            useLogo: settings.IsUseLogo,
            logo: logo);
        
        // convert stream to byte array
        var bytes = new byte[stream.Length];
        await stream.ReadExactlyAsync(bytes, 0, (int)stream.Length);
        
        return new QrCodeDto
        {
            Content = bytes
        };
    }
}
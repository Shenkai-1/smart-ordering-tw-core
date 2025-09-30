using System;
using System.IO;
using System.Threading.Tasks;
using Manh.QrCode;
using Manh.QrCode.Models;
using Microsoft.AspNetCore.Mvc;
using SkiaSharp;
using SmartOrdering.Permissions;
using SmartOrdering.Ui;
using Volo.Abp.BlobStoring;
using Volo.Abp.MultiTenancy;
using Volo.Abp.SettingManagement;

namespace SmartOrdering.Settings;

[Authorize(SmartOrderingPermissions.Settings.Qrcode)]
public class QrcodeSettingsAppService : SmartOrderingAppService, IQrcodeSettingsAppService
{
    public QrcodeSettingsAppService(ISettingManager settingManager, IBlobContainer blobContainer)
    {
        SettingManager = settingManager;
        BlobContainer = blobContainer;
    }

    protected ISettingManager SettingManager;
    protected IBlobContainer BlobContainer;
    
    public async Task<QrcodeSettingsDto> GetAsync()
    {
        var settingsDto = new QrcodeSettingsDto()
        {
            IsUseLogo = Convert.ToBoolean(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.IsUseLogo)),
            Logo =  await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.Logo), 
            Color = await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.Color) ,
            Type = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.Type)),
            MobileAppUrl = await SettingProvider.GetOrNullAsync(SmartOrderingSettings.QrcodeSettingNames.MobileAppUrl)
        };

        if (CurrentTenant.IsAvailable)
        {
            settingsDto.IsUseLogo = Convert.ToBoolean(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.QrcodeSettingNames.IsUseLogo, CurrentTenant.GetId(), false));
            settingsDto.Logo = await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.QrcodeSettingNames.Logo, CurrentTenant.GetId(), false);
            settingsDto.Color = await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.QrcodeSettingNames.Color, CurrentTenant.GetId(), false);
            settingsDto.Type = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.QrcodeSettingNames.Type, CurrentTenant.GetId(), false));
            settingsDto.MobileAppUrl = await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.QrcodeSettingNames.MobileAppUrl, CurrentTenant.GetId(), false);
        }

        return settingsDto;
    }

    public async Task UpdateAsync([FromForm] UpdateQrcodeSettingsDto input)
    {
        if(input.LogoFile != null)
        {
            // read the bytes of the file using MemoryStream
            using var memoryStream = new MemoryStream();
            await input.LogoFile.CopyToAsync(memoryStream);
            
            // Save the file to the blob container
            // get file extension
            var extension = Path.GetExtension(input.LogoFile.FileName);
            var logoBlobName = "qrcode-logo" + extension;
            await BlobContainer.SaveAsync(logoBlobName, memoryStream.ToArray(), overrideExisting: true);
            await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.QrcodeSettingNames.Logo, logoBlobName);
        }
        
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.QrcodeSettingNames.IsUseLogo, input.IsUseLogo.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.QrcodeSettingNames.Color, input.Color);
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.QrcodeSettingNames.Type, input.Type.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.QrcodeSettingNames.MobileAppUrl, input.MobileAppUrl);
    }

    public async Task<QrCodeDto> GenerateSampleAsync(string content)
    {
        if (string.IsNullOrEmpty(content))
        {
            throw new ArgumentNullException(nameof(content));
        }
        
        var settings = await GetAsync();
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
        
        var stream = SkQrCodeUtil.GenerateQrCode(content, 
            darkColor: skColor,       
            lightColor: SKColors.Transparent,
            type: type, 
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
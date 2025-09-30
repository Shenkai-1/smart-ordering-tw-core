using Microsoft.Extensions.DependencyInjection;
using SmartOrdering.Files;
using Volo.Abp.Account;
using Volo.Abp.FeatureManagement;
using Volo.Abp.Identity;
using Volo.Abp.Modularity;
using Volo.Abp.PermissionManagement;
using Volo.Abp.SettingManagement;

namespace SmartOrdering;

[DependsOn(
    typeof(SmartOrderingDomainSharedModule),
    typeof(AbpFeatureManagementApplicationContractsModule),
    typeof(AbpSettingManagementApplicationContractsModule),
    typeof(AbpIdentityApplicationContractsModule),
    typeof(AbpAccountApplicationContractsModule),
    typeof(AbpPermissionManagementApplicationContractsModule)
)]
public class SmartOrderingApplicationContractsModule : AbpModule
{
    public override void PreConfigureServices(ServiceConfigurationContext context)
    {
        SmartOrderingDtoExtensions.Configure();
    }

    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        // Config FileBlob options that allow to get it from Dependency Injection
        // context.Services.Configure<FileBlobOptions>(context.Services.GetConfiguration().GetSection("FileBlob"));

        // Configuring the FileBlob service
        Configure<FileBlobOptions>(options =>
        {
            // options.RootPath = "api/file/";
            // options.DowndloadPath = "api/file/download";
            // options.UploadPath = "api/file/upload";
            // options.DeletePath = "api/file/delete";
            // options.ImageViewPath = "api/file/image";
        });

        context.Services.AddSingleton<FileBlobOptions>(new FileBlobOptions
        {
            // Configure your FileBlobOptions here
        });
    }
}
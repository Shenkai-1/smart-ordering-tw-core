using System.Text.Json;
using Microsoft.Extensions.FileProviders;
using SmartOrdering.Localization;
using SmartOrdering.Permissions;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Uow;
using Volo.Abp.VirtualFileSystem;

namespace SmartOrdering.BackOffice.Data.DataSeed;

public class LocalizationDataSeedContributor : IBackOfficeDataSeedContributor, ITransientDependency
{
    private readonly ILanguageAppService _languageAppService;
    private readonly ILocalizationTextAppService _localizationTextAppService;
    private readonly IVirtualFileProvider _virtualFileProvider;

    public LocalizationDataSeedContributor(
        IVirtualFileProvider virtualFileProvider, 
        ILocalizationTextAppService localizationTextAppService, 
        ILanguageAppService languageAppService)
    {
        _virtualFileProvider = virtualFileProvider;
        _localizationTextAppService = localizationTextAppService;
        _languageAppService = languageAppService;
    }

    [UnitOfWork]
    public async Task SeedAsync(DataSeedContext context)
    {
        // await SeedLanguagesAsync();
        await SeedLocalizationTextsAsync();
    }
    
    private async Task SeedLocalizationTextsAsync()
    {

        var langs = await _languageAppService.GetListAsync(new GetLanguageListDto()
        {
            MaxResultCount = 1000
        });
        
        foreach (var language in langs.Items)
        {
            // get localization texts for each language
            // Try to get json file embedded in the assembly Domain.Shared
            var localizations = await GetLocalizationDataAsync(
                language.CultureName
            );

            if (localizations == null)
            {
                // throw new InvalidOperationException($"Failed to get localization texts for {language.CultureName}");
                continue;
            }

            foreach (var (key, value) in localizations.Texts)
            {
                var existingTexts = await _localizationTextAppService.GetByKeyAsync(key);
                var existingText = existingTexts.FirstOrDefault(x => x.LanguageId == language.Id);
                if (existingText == null)
                {
                    var localizationText = new CreateLocalizationTextDto()
                    {
                        LanguageId = language.Id,
                        Key = key,
                        Value = value
                    };

                    await _localizationTextAppService.CreateAsync(localizationText);
                }
            }
        }
    }

    private async Task<LocalizationData?> GetLocalizationDataAsync(string cultureName)
    {
        // Construct the resource name based on the namespace and file name
        var resourceName = $"Localization/BackOffice/{cultureName}.json";

        // Get the file from the virtual file system
        var file = _virtualFileProvider.GetFileInfo(resourceName);

        if (!file.Exists)
        {
            return null; // Return null if file doesn't exist
        }

        // Read the content of the file
        var fileContent = await file.ReadAsStringAsync();

        // Deserialize the JSON content to your desired model
        var localizationData = JsonSerializer.Deserialize<LocalizationData>(fileContent);

        return localizationData;
    }

    public class LocalizationData
    {
        public string Culture { get; set; } = default!;
        public Dictionary<string, string> Texts { get; set; } = default!;
    }
}
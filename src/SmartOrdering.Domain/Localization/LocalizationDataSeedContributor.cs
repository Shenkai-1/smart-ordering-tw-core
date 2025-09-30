using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.FileProviders;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Uow;
using Volo.Abp.VirtualFileSystem;

namespace SmartOrdering.Localization;

public class LocalizationDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly ILanguageRepository _languageRepository;
    private readonly ILocalizationTextRepository _localizationTextRepository;
    private readonly IVirtualFileProvider _virtualFileProvider;

    public LocalizationDataSeedContributor(
        ILanguageRepository languageRepository,
        ILocalizationTextRepository localizationTextRepository,
        IVirtualFileProvider virtualFileProvider)
    {
        _languageRepository = languageRepository;
        _localizationTextRepository = localizationTextRepository;
        _virtualFileProvider = virtualFileProvider;
    }

    [UnitOfWork]
    public async Task SeedAsync(DataSeedContext context)
    {
        await SeedLanguagesAsync();
        await SeedLocalizationTextsAsync();
    }


    // Get the list of languages from AbpLocalizationOptions
    private readonly List<Language> BuiltInLanguages = new()
    {
        new("English", "en", "English"), //, isDefault: true),
        new("简体中文", "zh-Hans", "简体中文"), //, isDefault: false),
        new("繁體中文", "zh-Hant", "繁體中文") //, isDefault: false)
    };

    private async Task SeedLanguagesAsync()
    {
        foreach (var lang in BuiltInLanguages)
        {
            if (await _languageRepository.FindByCultureNameAsync(lang.CultureName) == null)
            {
                var newLanguage = new Language(
                    name: lang.Name,
                    cultureName: lang.CultureName,
                    // uiCultureName: lang.CultureName,
                    displayName: lang.DisplayName
                    // isEnabled: true
                );

                // if (lang.IsDefault)
                // {
                //     newLanguage.IsDefault = true;
                // }

                await _languageRepository.InsertAsync(newLanguage, autoSave: true);
            }
        }
    }
    
    private string[] resourceNames =
    [
        "SmartOrdering",
        "BackOffice"
    ];

    private async Task SeedLocalizationTextsAsync()
    {
        foreach (var language in BuiltInLanguages)
        {
            foreach (var resourceName in resourceNames)
            {
                // get localization texts for each language
                // Try to get json file embedded in the assembly Domain.Shared
                var localizations = await GetLocalizationDataAsync(
                    resourceName,
                    language.CultureName
                );

                if (localizations == null 
                    // || localizations.Texts! == null 
                    || localizations.Texts?.Count == 0)
                {
                    // throw new InvalidOperationException($"Failed to get localization texts for {language.CultureName}");
                    continue;
                }

                // get language entity
                var lang = await _languageRepository.FindByCultureNameAsync(language.CultureName);

                if (lang == null)
                {
                    // create new language entity
                    lang = new Language(
                        name: language.Name,
                        cultureName: language.CultureName,
                        displayName: language.DisplayName
                    );

                    await _languageRepository.InsertAsync(lang, autoSave: true);
                }

                foreach (var (key, value) in localizations.Texts!)
                {
                    var existingText = await _localizationTextRepository.FindAsync(
                        loc => loc.LanguageId == lang.Id && loc.Key == key
                    );

                    if (existingText == null)
                    {
                        var localizationText = new LocalizationText(
                            languageId: lang.Id,
                            key: key,
                            value: value
                        );

                        await _localizationTextRepository.InsertAsync(localizationText, autoSave: true);
                    }
                    else
                    {
                        // override if resourceName is BackOffice
                        if (resourceName == "BackOffice" && existingText.LastModificationTime == null) // Ingore if already modified
                        {
                            existingText.Value = value;
                            await _localizationTextRepository.UpdateAsync(existingText, autoSave: true);
                        }
                    }
                }
            }
        }
    }

    private async Task<JsonLocalizationData?> GetLocalizationDataAsync(string resourceName, string cultureName)
    {
        // Construct the resource name based on the namespace and file name
        var resource = $"Localization/{resourceName}/{cultureName}.json";

        // Get the file from the virtual file system
        var file = _virtualFileProvider.GetFileInfo(resource);

        if (!file.Exists)
        {
            return null; // Return null if file doesn't exist
        }

        // Read the content of the file
        var fileContent = await file.ReadAsStringAsync();

        // Deserialize the JSON content to your desired model
        
        // json deserialization options with case insensitive
        var options = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };
        
        var localizationData = JsonSerializer.Deserialize<JsonLocalizationData>(fileContent, options);

        return localizationData;
    }
}
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Services;

namespace SmartOrdering.Localization;

/// <summary>
/// Domain service to manage localization.
/// </summary>
public class LocalizationManager : DomainService, ITransientDependency
{
    public readonly ILocalizationTextRepository _localizationRepository;
    public readonly ILanguageRepository _languageRepository;

    public LocalizationManager(ILocalizationTextRepository localizationRepository,
        ILanguageRepository languageRepository)
    {
        _localizationRepository = localizationRepository;
        _languageRepository = languageRepository;
    }

    // Get localization string from the database by culture name and key
    public async Task<string?> GetLocalizationStringAsync(string cultureName, string name)
    {
        var langQueryable = await _languageRepository.GetQueryableAsync();
        var localizationQueryable = await _localizationRepository.GetQueryableAsync();

        var query = from lang in langQueryable
            join localization in localizationQueryable on lang.Id equals localization.LanguageId
            where lang.CultureName == cultureName && localization.Key == name
            select localization.Value;

        return await AsyncExecuter.SingleOrDefaultAsync(query);
    }


    // Get localizations by culture name
    public async Task<List<LocalizationText>> GetLocalizationsByCultureNameAsync(string cultureName)
    {
        var langQueryable = await _languageRepository.GetQueryableAsync();
        var localizationQueryable = await _localizationRepository.GetQueryableAsync();

        var query = from lang in langQueryable
            join localization in localizationQueryable on lang.Id equals localization.LanguageId
            where lang.CultureName == cultureName
            select localization;

        return await AsyncExecuter.ToListAsync(query);
    }

    // Get all cultures
    public async Task<List<string>> GetCulturesAsync()
    {
        var langQueryable = await _languageRepository.GetQueryableAsync();

        var query = from lang in langQueryable
            select lang.CultureName;

        return await AsyncExecuter.ToListAsync(query);
    }
}
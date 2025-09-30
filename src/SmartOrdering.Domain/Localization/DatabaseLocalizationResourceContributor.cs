using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Localization;
using Volo.Abp.Localization;

namespace SmartOrdering.Localization;

public class DatabaseLocalizationResourceContributor : ILocalizationResourceContributor
{
    protected LocalizationManager LocalizationManager { get; set; } = null!;

    public virtual void Initialize(LocalizationResourceInitializationContext context)
    {
        LocalizationManager = context.ServiceProvider.GetRequiredService<LocalizationManager>();
    }

    public virtual LocalizedString? GetOrNull(string cultureName, string name)
    {
        try
        {
            var localization = LocalizationManager.GetLocalizationStringAsync(cultureName, name).Result;

            // Return the value if found
            if (localization != null)
            {
                return new LocalizedString(name, localization, false);
            }

            // Return null if not found
            return null;
        }
        catch (Exception)
        {
            return null;
        }
    }

    public virtual void Fill(string cultureName, Dictionary<string, LocalizedString> dictionary)
    {
        try
        {
            // Fill the dictionary with localized strings from the database
            var localizations = LocalizationManager.GetLocalizationsByCultureNameAsync(cultureName).Result;

            foreach (var localization in localizations)
            {
                dictionary[localization.Key] = new LocalizedString(localization.Key, localization.Value, false);
            }
        }
        catch (Exception)
        {
            // ignored
        }
    }

    public virtual async Task FillAsync(string cultureName, Dictionary<string, LocalizedString> dictionary)
    {
        try
        {
            var localizations = await LocalizationManager.GetLocalizationsByCultureNameAsync(cultureName);

            foreach (var localization in localizations)
            {
                dictionary[localization.Key] = new LocalizedString(localization.Key, localization.Value, false);
            }
        }
        catch (Exception)
        {
            // ignored
        }
    }

    public virtual async Task<IEnumerable<string>> GetSupportedCulturesAsync()
    {
        try
        {
            // Get the list of supported cultures from the database
            var cultures = await LocalizationManager.GetCulturesAsync();

            return cultures;
        }
        catch (Exception)
        {
            return new List<string>();
        }
    }

    public virtual bool IsDynamic => true; // Indicates that this is a dynamic resource contributor
}
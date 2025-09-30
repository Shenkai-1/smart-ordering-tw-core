using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Localization;
using Volo.Abp.Localization;
using Volo.Abp.Localization.VirtualFiles.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.DependencyInjection;

namespace SmartOrdering.Localization
{
    public class HybridLocalizationResourceContributor : DatabaseLocalizationResourceContributor
    {
        const string virtualPath = "/Localization/SmartOrdering";
        
        protected ILocalizationResourceContributor _fallbackContributor;
        protected IDistributedCache? _cache = default!;

        public HybridLocalizationResourceContributor()
        {
            _fallbackContributor = new JsonVirtualFileLocalizationResourceContributor(
                virtualPath.EnsureStartsWith('/')
            );
        }

        public HybridLocalizationResourceContributor(
            ILocalizationResourceContributor fallbackContributor)
        {
            _fallbackContributor = fallbackContributor;
        }

        public override void Initialize(LocalizationResourceInitializationContext context)
        {
            _cache = context.ServiceProvider.GetRequiredService<IDistributedCache>();
            base.Initialize(context);                                                
        }

        public override LocalizedString? GetOrNull(string cultureName, string name)
        {
            var cacheKey = $"Localization:{cultureName}:{name}";
            if (_cache != null)
            {
                var cachedValue = _cache.GetString(cacheKey);

                if (cachedValue != null)
                {
                    return new LocalizedString(name, cachedValue);
                }
            }

            // First, try to get the localized string from the custom resource provider.
            var localizedString = base.GetOrNull(cultureName, name);

            // If not found, fallback to the default contributor (e.g., database or embedded resources).
            if (localizedString == null)
            {
                localizedString = _fallbackContributor.GetOrNull(cultureName, name);
            }

            if (_cache != null)
            {
                if (localizedString != null)
                {
                    _cache.SetString(cacheKey, localizedString.Value);
                }
            }

            return localizedString;
        }
        
        public override void Fill(string cultureName, Dictionary<string, LocalizedString> dictionary)
        {
            if (_cache != null)
            {
                // Try to get entries from cache first
                foreach (var key in dictionary.Keys.ToList())
                {
                    var cacheKey = $"Localization:{cultureName}:{key}";
                    var cachedValue = _cache.GetString(cacheKey);

                    if (cachedValue != null)
                    {
                        // If the cache contains the value, add it to the dictionary
                        dictionary[key] = new LocalizedString(key, cachedValue);
                    }
                }
            }

            // If the dictionary still has missing values, fill from the custom resource provider
            var missingKeys = dictionary.Where(kv => string.IsNullOrEmpty(kv.Value.Value)).Select(kv => kv.Key).ToList();
            if (missingKeys.Any())
            {
                base.Fill(cultureName, dictionary);
            }

            if (_cache != null)
            {
                // After filling the dictionary, cache the entries
                foreach (var entry in dictionary)
                {
                    var cacheKey = $"Localization:{cultureName}:{entry.Key}";
                    var cacheEntryOptions = new DistributedCacheEntryOptions
                    {
                        AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1) // Example TTL of 1 hour
                    };

                    // Set the value in the cache
                    _cache.SetString(cacheKey, entry.Value.Value, cacheEntryOptions);
                }
            }

            // If necessary, fill from the fallback source.
            // _fallbackContributor.Fill(cultureName, dictionary);
        }

        public override async Task FillAsync(string cultureName, Dictionary<string, LocalizedString> dictionary)
        {
            if (_cache != null)
            {
                // Try to get entries from cache first
                var cacheTasks = dictionary.Keys.Select(async key =>
                {
                    var cacheKey = $"Localization:{cultureName}:{key}";
                    var cachedValue = await _cache.GetStringAsync(cacheKey);
                    if (cachedValue != null)
                    {
                        // If the cache contains the value, add it to the dictionary
                        dictionary[key] = new LocalizedString(key, cachedValue);
                    }
                });

                // Wait for all cache retrieval tasks to complete
                await Task.WhenAll(cacheTasks);
            }

            // If the dictionary still has missing values, fill from the custom resource provider
            var missingKeys = dictionary.Where(kv => string.IsNullOrEmpty(kv.Value.Value)).Select(kv => kv.Key).ToList();
            if (missingKeys.Any())
            {
                await base.FillAsync(cultureName, dictionary);
            }

            if (_cache != null)
            {
                // After filling the dictionary, cache the entries
                var cacheSetTasks = dictionary.Select(entry =>
                {
                    var cacheKey = $"Localization:{cultureName}:{entry.Key}";
                    var cacheEntryOptions = new DistributedCacheEntryOptions
                    {
                        AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1) // Example TTL of 1 hour
                    };

                    // Set the value in the cache asynchronously
                    return _cache.SetStringAsync(cacheKey, entry.Value.Value, cacheEntryOptions);
                });

                // Execute all cache set tasks in parallel
                await Task.WhenAll(cacheSetTasks);
            }
            
            // If necessary, fill asynchronously from the fallback source.
            // await _fallbackContributor.FillAsync(cultureName, dictionary);
        }

        public override async Task<IEnumerable<string>> GetSupportedCulturesAsync()
        {
            // Return supported cultures from both the custom source and fallback.
            var databaseCultures = await base.GetSupportedCulturesAsync();
            var fallbackCultures = await _fallbackContributor.GetSupportedCulturesAsync();

            // Merge the results (assuming you want both sets of cultures combined).
            return databaseCultures.Concat(fallbackCultures);
        }

        public override bool IsDynamic => true; // Indicates if the resource is dynamic.
    }
}
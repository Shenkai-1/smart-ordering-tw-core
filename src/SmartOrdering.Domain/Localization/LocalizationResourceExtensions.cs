using System;
using System.Diagnostics.CodeAnalysis;
using Volo.Abp;
using Volo.Abp.Localization;
using Volo.Abp.Localization.VirtualFiles.Json;

namespace SmartOrdering.Localization;

public static class LocalizationResourceExtensions
{
    public static TLocalizationResource AddHybridContributor<TLocalizationResource>(
        [NotNull] this TLocalizationResource localizationResource,
        [NotNull] string virtualPath)
        where TLocalizationResource : LocalizationResourceBase
    {
        Check.NotNull(localizationResource, nameof(localizationResource));
        Check.NotNull(virtualPath, nameof(virtualPath));

        var virtualFileContributor = new JsonVirtualFileLocalizationResourceContributor(
            virtualPath.EnsureStartsWith('/'));

        var databaseContributor = new DatabaseLocalizationResourceContributor();

        var hybridContributor = new HybridLocalizationResourceContributor(
            (ILocalizationResourceContributor)virtualFileContributor);

        localizationResource.Contributors.Add(
            (ILocalizationResourceContributor)virtualFileContributor);

        localizationResource.Contributors.Add(databaseContributor);

        localizationResource.Contributors.Add(hybridContributor);

        return localizationResource;
    }
}
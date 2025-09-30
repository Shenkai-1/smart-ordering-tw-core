using Microsoft.Extensions.Localization;

namespace SmartOrdering.Localization;

public static class LocalizedMessageHelper
{
    public static string BuildLocalizedMessage(string entityKey, string actionKey, IStringLocalizer localizer)
    {
        return $"{localizer[entityKey]} {localizer[actionKey]}";
    }

    public static string? FormatMessage(string? formatKey, string entityName, IStringLocalizer localizer)
    {
        if (formatKey == null)
        {
            return null;
        }

        return string.Format(localizer[formatKey], entityName);
    }
}
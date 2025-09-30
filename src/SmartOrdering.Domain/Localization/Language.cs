using System;
using System.Collections.Generic;
using SmartOrdering.Entities;

namespace SmartOrdering.Localization;

public partial class Language : BaseEntity<Guid>
{
    public string Name { get; set; } = default!; // e.g., "English"
    public string DisplayName { get; set; } = default!; // e.g., "English (United States)"
    public string CultureName { get; set; } = default!; // e.g., "en", "zh-Hans", "zh-Hant"

    public virtual ICollection<LocalizationText> LocalizationTexts { get; set; } = new List<LocalizationText>();

    // For Serialization
    public Language()
    {
    }

    public Language(string name, string cultureName, string displayName)
    {
        Name = name;
        DisplayName = displayName;
        CultureName = cultureName;
    }
}
using System;
using SmartOrdering.Entities;

namespace SmartOrdering.Localization;

public partial class LocalizationText : BaseEntity<Guid>
{
    public Guid LanguageId { get; set; } = default!; // Foreign key to Language
    public string Key { get; set; } = default!; // e.g., "Permissions:Create"
    public string Value { get; set; } = default!; // e.g., "Create"

    public virtual Language Language { get; set; } = default!;

    // Constructor
    public LocalizationText()
    {
    }

    // Constructor
    public LocalizationText(Guid languageId, string key, string value)
    {
        LanguageId = languageId;
        Key = key;
        Value = value;
    }
}
using System.Collections.Generic;

namespace SmartOrdering.Localization;

public class UpdateMultipleLocalizationTextDto
{
    public string Key { get; set; } = default!;
    public List<LanguageLocalizationTextValueDto> Values { get; set; } = new();
}
using System.Collections.Generic;

namespace SmartOrdering.Localization;

public class JsonLocalizationData
{
    public string Culture { get; set; } = default!;
    public Dictionary<string, string> Texts { get; set; } = default!;
}
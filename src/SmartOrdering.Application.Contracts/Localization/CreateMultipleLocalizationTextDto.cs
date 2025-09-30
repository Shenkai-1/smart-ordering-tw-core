using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace SmartOrdering.Localization;

public class CreateMultipleLocalizationTextDto
{
    [Required, MaxLength(250)] 
    public string Key { get; set; } = default!;
    
    public List<LanguageLocalizationTextValueDto> Values { get; set; } = new();
}

public class LanguageLocalizationTextValueDto
{
    [Required] 
    public Guid LanguageId { get; set; }
    public string? Value { get; set; } = default!;
}
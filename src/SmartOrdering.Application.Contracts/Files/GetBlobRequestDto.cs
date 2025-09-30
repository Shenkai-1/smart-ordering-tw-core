using System.ComponentModel.DataAnnotations;

namespace SmartOrdering.Files;

public class GetBlobRequestDto
{
    [Required] public string Name { get; set; } = default!;
}
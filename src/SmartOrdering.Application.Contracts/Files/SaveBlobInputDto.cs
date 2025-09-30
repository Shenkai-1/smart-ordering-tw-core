using System.ComponentModel.DataAnnotations;

namespace SmartOrdering.Files;

public class SaveBlobInputDto
{
    public byte[] Content { get; set; } = default!;

    [Required] public string Name { get; set; } = default!;
}
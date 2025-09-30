using System.ComponentModel.DataAnnotations;

namespace SmartOrdering.Materials;

public class ReplenishMaterialDto
{
    [Range(1, int.MaxValue)] public int Quantity { get; set; }
    public string ConcurrencyStamp { get; set; } = default!;
}
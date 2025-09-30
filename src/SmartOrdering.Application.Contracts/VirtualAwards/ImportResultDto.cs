namespace SmartOrdering.VirtualAwards;

public class ImportResultDto
{
    public string Number { get; set; } = default!;
    public bool Success { get; set; } = default!;
    public string? ErrorMessage { get; set; }
}
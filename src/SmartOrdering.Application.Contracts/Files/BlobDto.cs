namespace SmartOrdering.Files;

public class BlobDto
{
    public byte[] Content { get; set; } = default!;

    public string Name { get; set; } = default!;

    public string ContentType { get; set; } = "application/octet-stream";

    // public long Size { get; set; }
}
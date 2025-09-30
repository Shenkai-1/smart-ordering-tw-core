namespace SmartOrdering.Ui;

public class QrCodeDto
{
    public byte[] Content { get; set; } = default!;

    public string? Name { get; set; }

    public string ContentType { get; set; } = "image/png";
}
using System;

namespace SmartOrdering.Mobile.Models;

public class SerialNumberModel
{
    public string VirtualAward { get; set; } = default!;
    public string SerialNumber { get; set; } = default!;
    public ClaimStatus Status { get; set; }
    public DateTime? Date { get; set; }
}
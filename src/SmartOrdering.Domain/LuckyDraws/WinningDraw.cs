using System;
using SmartOrdering.Entities;
using SmartOrdering.Members;
using SmartOrdering.Orders;
using SmartOrdering.Products;

namespace SmartOrdering.LuckyDraws;

public class WinningDraw : BaseEntity<Guid>
{
    public Guid? OrderId { get; set; }
    public virtual Order? Order { get; set; } = default!;
    
    public Guid LuckyDrawId { get; set; }
    public virtual LuckyDraw LuckyDraw { get; set; } = default!;

    /// <summary>
    /// Winning product id
    /// </summary>
    public Guid WinningItemId { get; set; }
    public virtual Product WinningItem { get; set; } = default!;
    public bool IsClaimed { get; set; } = false;
    public DateTime? ClaimTime { get; set; }

    // public Guid? MemberId { get; set; }
    // public virtual Member? Member { get; set; } = default!;
}
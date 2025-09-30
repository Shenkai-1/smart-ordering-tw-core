using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Domain.Values;

namespace SmartOrdering.LuckyDraws;

public class WinningItem : ValueObject
{
    public Guid ProductId { get; set; }
    
    // Winning history
    public int WinningCount { get; set; } = 0;
    
    // Winning probability
    [Range(0, 1)]
    public decimal WinningProbability { get; set; } = 1; // 1 means 100%
    
    // Winning rate
    [Range(0, 1)]
    public decimal? WinningRate { get; set; } = 0;
    
    // Winning limit
    public int WinningLimit { get; set; } = -1; // -1 means no limit
    
    // Winning Min Amount
    // This is the minimum amount that the customer must spend to be eligible to win this item.
    public decimal WinningMinAmount { get; set; } = 0;
    
    protected override IEnumerable<object> GetAtomicValues()
    {
        yield return ProductId;
    }
}
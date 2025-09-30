using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace SmartOrdering.LuckyDraws;

public class UpdateOrCreateWinningItemDto
{
    // [Required]
    public Guid ProductId { get; set; }
    
    // // Winning rate
    // [Range(0, 1)]
    // public decimal? WinningRate { get; set; } = 0;
    //
    // // Winning limit
    // public int? WinningLimit { get; set; } = -1; // -1 means no limit
    
    // Winning Min Amount
    // This is the minimum amount that the customer must spend to be eligible to win this item.
    
    [JsonConverter(typeof(DecimalConverter))]
    public decimal? WinningMinAmount { get; set; } = 0;
}

public class WinningItemDto
{
    // Product information
    public Guid ProductId { get; set; }
    public string? ProductName { get; set; }
    public string? ProductImage { get; set; }
    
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
}

public class DecimalConverter : JsonConverter<decimal?>
{
    public override decimal? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        if (reader.TokenType == JsonTokenType.Null)
        {
            return null; // Handle null values
        }

        if (reader.TokenType == JsonTokenType.String)
        {
            var value = reader.GetString();
            if (string.IsNullOrWhiteSpace(value))
            {
                return null; // Handle empty string case
            }

            if (decimal.TryParse(value, out decimal result))
            {
                return result; // Return parsed decimal value
            }
        }

        if (reader.TokenType == JsonTokenType.Number)
        {
            return reader.GetDecimal(); // Return decimal for valid number token
        }

        return null; // Return null for any invalid format
    }

    public override void Write(Utf8JsonWriter writer, decimal? value, JsonSerializerOptions options)
    {
        writer.WriteStartObject();
        writer.WriteEndObject();
    }
}
using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Ui;

public interface IQrCodeAppService : IApplicationService
{
    // Generate QrCode by string content
    Task<QrCodeDto> GenerateAsync(string content);

    // Generate QrCode for table
    Task<QrCodeDto> GenerateTableAsync(Guid tableId, string? host = null);

    // Generate QrCode for TopUp e-wallet
    Task<QrCodeDto> GenerateTopUpAsync(Guid memberId, decimal amount);

    // Generate QrCode for Update Order Status
    Task<QrCodeDto> GenerateOrderStatusAsync(Guid orderId);

    // Generate QrCode for Claim promotion free item
    Task<QrCodeDto> GeneratePromotionAsync(Guid orderId);

    // Generate QrCode for Claim Lucky Draw prize
    Task<QrCodeDto> GenerateLuckyDrawAsync(Guid winningDrawId);
}
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Files;

public interface IFileAppService : IApplicationService
{
    Task<string> SaveBlobAsync(SaveBlobInputDto input);

    Task<BlobDto?> GetBlobAsync(GetBlobRequestDto input);
}
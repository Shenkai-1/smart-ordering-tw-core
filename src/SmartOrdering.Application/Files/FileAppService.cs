using System;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.BlobStoring;

namespace SmartOrdering.Files;

public class FileAppService : ApplicationService, IFileAppService
{
    private readonly IBlobContainer _fileContainer;

    public FileAppService(IBlobContainer fileContainer)
    {
        _fileContainer = fileContainer;
    }

    public async Task<string> SaveBlobAsync(SaveBlobInputDto input)
    {
        try
        {
            await _fileContainer.SaveAsync(input.Name, input.Content, true);
            return input.Name;
        }
        catch (Exception e)
        {
            Logger.LogWarning(e, "Failed to save file");
            // throw new UserFriendlyException("Failed to save file");
            return string.Empty;
        }
    }

    public async Task<BlobDto?> GetBlobAsync(GetBlobRequestDto input)
    {
        try{
            var blob = await _fileContainer.GetAllBytesAsync(input.Name);

            return new BlobDto
            {
                Name = input.Name,
                Content = blob
            };
        }
        catch (Exception e)
        {
            Logger.LogWarning(e, "File not found");
            // throw new UserFriendlyException("File not found");
            return null;
        }
    }
}
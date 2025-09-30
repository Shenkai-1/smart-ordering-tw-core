using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using SmartOrdering.Files;
using SmartOrdering.Images;
using SmartOrdering.Models;
using Volo.Abp;

namespace SmartOrdering.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FileController : SmartOrderingController
{
    private readonly IFileAppService _fileAppService;
    private readonly string _cacheDirectory = ".cache/images";

    public FileController(IFileAppService fileAppService)
    {
        _fileAppService = fileAppService;
    }

    [HttpPost]
    [Route("upload")]
    public async Task<string> PostUploadAsync(IFormFile file)
    {
        using (var memoryStream = new MemoryStream())
        {
            await file.CopyToAsync(memoryStream);

            return await _fileAppService.SaveBlobAsync(new SaveBlobInputDto
            {
                Name = file.FileName,
                Content = memoryStream.ToArray()
            });
        }
    }

    [HttpGet]
    [Route("download")]
    public async Task<IActionResult> GetDownloadAsync(string blobName, bool? flushCache = false)
    {
        // find blob by name in local cache
        var cacheFilePath = Path.Combine(_cacheDirectory, blobName);
        if (flushCache == true)
        {
            if (System.IO.File.Exists(cacheFilePath))
            {
                System.IO.File.Delete(cacheFilePath);
            }
        }
        
        if (System.IO.File.Exists(cacheFilePath))
        {
            var fileBytes = System.IO.File.ReadAllBytes(cacheFilePath);
            return File(fileBytes, "application/octet-stream", blobName);
        }
        
        var fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = blobName });
        
        if(fileDto == null)
        {
            return NotFound();
        }
        
        // save blob to local cache
        if (!Directory.Exists(_cacheDirectory))
        {
            Directory.CreateDirectory(_cacheDirectory);
        }

        System.IO.File.WriteAllBytes(cacheFilePath, fileDto.Content);

        return File(fileDto.Content, "application/octet-stream", fileDto.Name);
    }

    // image view
    [HttpGet]
    [Route("image/{blobName}")]
    public async Task<IActionResult> GetImageAsync(string blobName, bool? flushCache = false)
    {
        var contentType = GetContentType(blobName);

        // find blob by name in local cache
        var cacheFilePath = Path.Combine(_cacheDirectory, blobName);
        
        if (flushCache == true)
        {
            if (System.IO.File.Exists(cacheFilePath))
            {
                System.IO.File.Delete(cacheFilePath);
            }
        }
        
        if (System.IO.File.Exists(cacheFilePath))
        {
            var fileBytes = System.IO.File.ReadAllBytes(cacheFilePath);
            return File(fileBytes, contentType);
        }
        
        var fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = blobName });

        if(fileDto == null)
        {
            return NotFound();
        }
        
        // save blob to local cache
        if (!Directory.Exists(_cacheDirectory))
        {
            Directory.CreateDirectory(_cacheDirectory);
        }
        
        System.IO.File.WriteAllBytes(cacheFilePath, fileDto.Content);

        return File(fileDto.Content, contentType);
    }

    // Thumbnail view
    [HttpGet]
    [Route("thumbnail/{blobName}")]
    public async Task<IActionResult> GetThumbnailAsync(string blobName, bool? flushCache = false)
    {
        var contentType = GetContentType(blobName);
        
        var thumbnailBlobName = blobName.Replace(".", "-thumbnail.");
        
        // find blob by name in local cache
        var cacheFilePath = Path.Combine(_cacheDirectory, thumbnailBlobName);
        
        if (flushCache == true)
        {
            if (System.IO.File.Exists(cacheFilePath))
            {
                System.IO.File.Delete(cacheFilePath);
            }
        }
        
        if (System.IO.File.Exists(cacheFilePath))
        {
            var fileBytes = System.IO.File.ReadAllBytes(cacheFilePath);
            return File(fileBytes, contentType);
        }
        
        BlobDto? fileDto = null;

        try
        {
            fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = thumbnailBlobName });

            if (fileDto == null)
            {
                fileDto = await CreateThumbnailBlob(blobName, thumbnailBlobName);
            }
        }
        catch (FileNotFoundException e)
        {
            Logger.LogWarning(e, "Blob not found");
            return NotFound();
        }
        catch (Exception e)
        {
            Logger.LogWarning(e, "Blob not found");
            return NotFound();
        }
        
        // save blob to local cache
        if (!Directory.Exists(_cacheDirectory))
        {
            Directory.CreateDirectory(_cacheDirectory);
        }


        return File(fileDto.Content, contentType);
    }
    
    // Flush all cache
    [HttpPost]
    [Route("flush-cache")]
    public Task FlushCacheAsync()
    {
        if (Directory.Exists(_cacheDirectory))
        {
            Directory.Delete(_cacheDirectory, true);
        }

        return Task.CompletedTask;
    }
    

    private async Task<BlobDto> CreateThumbnailBlob(string blobName, string thumbnailBlobName, int width = 50,
        int height = 50)
    {
        BlobDto fileDto;
        try
        {
            // Get original image
            var blobDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = blobName });
            
            if(blobDto == null)
            {
                throw new FileNotFoundException();
            }

            // Resize image to thumbnail size 50x50
            var thumbnailContent = ImageHelper.ResizeImage(blobDto.Content, width, height);

            // Save thumbnail to blob storage
            await _fileAppService.SaveBlobAsync(new SaveBlobInputDto
            {
                Name = thumbnailBlobName,
                Content = thumbnailContent
            });

            // fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = thumbnailBlobName });
            fileDto = new BlobDto
            {
                Name = thumbnailBlobName,
                Content = thumbnailContent
            };
        }
        catch (Exception e)
        {
            Logger.LogWarning(e, "Blob not found");
            throw new UserFriendlyException("Blob not found");
        }

        return fileDto;
    }
    
    
    private static string GetContentType(string blobName)
    {
        // get image content type based on file extension
        var contentType = "image/jpeg";
        if (blobName.EndsWith(".png"))
        {
            contentType = "image/png";
        }
        else if (blobName.EndsWith(".gif"))
        {
            contentType = "image/gif";
        }
        else if (blobName.EndsWith(".bmp"))
        {
            contentType = "image/bmp";
        }

        return contentType;
    }

}
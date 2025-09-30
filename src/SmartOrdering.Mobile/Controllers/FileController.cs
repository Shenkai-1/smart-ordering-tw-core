using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Files;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class FileController : MobileController
{
    private readonly IFileAppService _fileAppService;

    public FileController(IFileAppService fileAppService)
    {
        _fileAppService = fileAppService;
    }

    // image view
    [HttpGet]
    [Route("image/{blobName}")]
    public async Task<IActionResult> GetImageAsync(string blobName)
    {
        var fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = blobName });

        if (fileDto == null)
        {
            // return NotFound();

            // Return a default image if the file is not found
            fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = "default-image.png" });
        }

        var response = File(fileDto.Content, fileDto.ContentType);

        // Add caching headers for 5 minutes
        Response.Headers["Cache-Control"] = "public, max-age=300"; // 5 minutes
        Response.Headers["Expires"] = DateTime.UtcNow.AddMinutes(5).ToString("R"); // Optional

        return response;
    }

    // get thumbnail image
    [HttpGet]
    [Route("thumbnail/{blobName}")]
    public async Task<IActionResult> GetThumbnailAsync(string blobName)
    {
        var thumbnailBlobName = blobName.Replace(".", "-thumbnail.");
        var fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = thumbnailBlobName });

        if (fileDto == null || fileDto?.Content == null)
        {
            // return NotFound();

            // Return a default image if the file is not found
            fileDto = await _fileAppService.GetBlobAsync(new GetBlobRequestDto { Name = "default-image.png" });
        }

        var response = File(fileDto!.Content, "image/jpeg");

        // Add caching headers for 5 minutes
        Response.Headers["Cache-Control"] = "public, max-age=300"; // 5 minutes
        Response.Headers["Expires"] = DateTime.UtcNow.AddMinutes(5).ToString("R"); // Optional

        return response;
    }
}
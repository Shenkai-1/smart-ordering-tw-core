using System;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.FaceRecognition;

namespace SmartOrdering.Controllers;

[Route("api/[controller]")]
public class FaceController : SmartOrderingController
{
    private readonly FaceRecognitionManager _faceRecognitionManager;

    public FaceController(FaceRecognitionManager faceRecognitionManager)
    {
        _faceRecognitionManager = faceRecognitionManager;
    }

    [HttpPost]
    [Route("process")]
    public async Task<IActionResult> ProcessImage(IFormFile image)
    {
        await using var imageStream = image.OpenReadStream();

        var faceDescriptor = await _faceRecognitionManager.GetFaceDescriptorAsync(imageStream, image.FileName);

        return Ok(faceDescriptor);
    }

    [HttpPost]
    [Route("image-base64")]
    public async Task<IActionResult> ProcessImageBase64(IFormFile image)
    {
        await using var imageStream = image.OpenReadStream();

        var faceDescriptor = await _faceRecognitionManager.GetFaceDescriptorAsync(imageStream, image.FileName);

        if (faceDescriptor == null)
        {
            return BadRequest("No face detected in the image");
        }

        // Convert face descriptor to json string and then to base64
        var faceDescriptorBase64 = Convert.ToBase64String(Encoding.UTF8.GetBytes(faceDescriptor.ToJson()));

        return Ok(faceDescriptorBase64);
    }
}
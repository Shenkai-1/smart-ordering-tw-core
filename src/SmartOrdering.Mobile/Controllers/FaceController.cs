using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.FaceRecognition;
using SmartOrdering.Members;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/face")]
public class FaceController : MobileController, IFaceRecognitionAppService
{
    private readonly IFaceRecognitionAppService _faceRecognitionAppService;

    public FaceController(IFaceRecognitionAppService faceRecognitionAppService)
    {
        _faceRecognitionAppService = faceRecognitionAppService;
    }

    [HttpPost]
    [Route("register")]
    public Task RegisterFaceAsync(string memberCode, IFormFile image)
    {
        return _faceRecognitionAppService.RegisterFaceAsync(memberCode, image);
    }

    [HttpPost]
    [Route("register/descriptor")]
    public Task RegisterFaceByDescriptorAsync(string memberCode, FaceDescriptor descriptor)
    {
        return _faceRecognitionAppService.RegisterFaceByDescriptorAsync(memberCode, descriptor);
    }

    [HttpPost]
    [Route("recognize")]
    public Task<MemberDto> RecognizeFaceAsync(IFormFile image)
    {
        return _faceRecognitionAppService.RecognizeFaceAsync(image);
    }

    [HttpPost]
    [Route("recognize/descriptor")]
    public Task<MemberDto> RecognizeFaceByDescriptorAsync(FaceDescriptor descriptor)
    {
        return _faceRecognitionAppService.RecognizeFaceByDescriptorAsync(descriptor);
    }

    [HttpPost]
    [Route("descriptor")]
    public Task<FaceDescriptor?> GetFaceDescriptorAsync(IFormFile image)
    {
        return _faceRecognitionAppService.GetFaceDescriptorAsync(image);
    }

    // Verify face with member code and descriptor
    [HttpPost]
    [Route("verify/descriptor")]
    public async Task<bool> VerifyByDescriptorAsync(FaceDescriptor descriptor)
    {
        if (string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return false;
        }

        // get current member code
        var memberCode = CurrentUser.UserName;

        var regcognizedMember = await _faceRecognitionAppService.RecognizeFaceByDescriptorAsync(descriptor);

        return regcognizedMember.Code.Equals(memberCode, StringComparison.OrdinalIgnoreCase);
    }

    // Verify face with member code and image
    [HttpPost]
    [Route("verify")]
    public async Task<bool> VerifyAsync(IFormFile image)
    {
        if (string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return false;
        }

        // get current member code
        var memberCode = CurrentUser.UserName;

        var regcognizedMember = await _faceRecognitionAppService.RecognizeFaceAsync(image);

        return regcognizedMember.Code.Equals(memberCode, StringComparison.OrdinalIgnoreCase);
    }
}
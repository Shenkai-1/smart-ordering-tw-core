using System;
using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using SmartOrdering.Members;
using Volo.Abp;
using Volo.Abp.BlobStoring;

namespace SmartOrdering.FaceRecognition;

[Authorize]
public class FaceRecognitionAppService : SmartOrderingAppService, IFaceRecognitionAppService
{
    // Inject IMemberRepository and FaceRecognitionService
    private readonly IMemberRepository _memberRepository;
    private readonly FaceRecognitionManager _faceRecognitionManager;

    protected IBlobContainer BlobContainer => LazyServiceProvider.GetRequiredService<IBlobContainer>();
    
    public FaceRecognitionAppService(
        IMemberRepository memberRepository,
        FaceRecognitionManager faceRecognitionManager)
    {
        _memberRepository = memberRepository;
        _faceRecognitionManager = faceRecognitionManager;
    }

    /// <summary>
    /// Api to register face by image.
    /// </summary>
    /// <param name="memberCode"></param>
    /// <param name="image"></param>
    /// <exception cref="UserFriendlyException"></exception>
    public async Task RegisterFaceAsync(string memberCode, IFormFile image)
    {
        var member = await _memberRepository.GetByCodeAsync(memberCode);

        if (member == null)
        {
            throw new UserFriendlyException("Member not found");
        }

        await using var imageStream = image.OpenReadStream();

        var faceDescriptor = await _faceRecognitionManager.GetFaceDescriptorAsync(imageStream, image.FileName);

        if (faceDescriptor == null)
        {
            throw new UserFriendlyException("Face detection failed");
        }
        
        member.FaceData = faceDescriptor;
        
        // update member's image
        imageStream.Position = 0;
        var bytes = await imageStream.GetAllBytesAsync();

        var blobName = $"members.{member.Id}.face";
        var extension = Path.GetExtension(image.FileName);
        blobName += extension;
        await BlobContainer.SaveAsync(blobName, bytes, overrideExisting: true);
        member.Image = blobName;

        await _memberRepository.UpdateAsync(member);
    }

    /// <summary>
    /// Api to register face by descriptor.
    /// </summary>
    /// <param name="memberCode"></param>
    /// <param name="descriptor"></param>
    /// <returns></returns>
    /// <exception cref="NotImplementedException"></exception>
    public async Task RegisterFaceByDescriptorAsync(string memberCode, FaceDescriptor descriptor)
    {
        var member = await _memberRepository.GetByCodeAsync(memberCode);

        if (member == null)
        {
            throw new UserFriendlyException("Member not found");
        }

        member.FaceData = descriptor;

        await _memberRepository.UpdateAsync(member);
    }

    /// <summary>
    /// Api to recognize face.
    /// </summary>
    /// <param name="image"></param>
    /// <returns></returns>
    public async Task<MemberDto> RecognizeFaceAsync(IFormFile image)
    {
        await using var imageStream = image.OpenReadStream();

        var faceLabel = await _faceRecognitionManager.RecognizeFaceAsync(imageStream, image.FileName);

        if (faceLabel == null || faceLabel == Guid.Empty)
        {
            throw new UserFriendlyException("Face recognition failed");
        }

        var member = await _memberRepository.GetAsync(x => x.Id == faceLabel); // Face label is member Id.

        if (member == null)
        {
            throw new UserFriendlyException("Face recognition failed");
        }

        return ObjectMapper.Map<Member, MemberDto>(member);
    }

    /// <summary>
    /// Recognize face by descriptor.
    /// </summary>
    /// <param name="descriptor"></param>
    /// <returns></returns>
    /// <exception cref="NotImplementedException"></exception>
    public async Task<MemberDto> RecognizeFaceByDescriptorAsync(FaceDescriptor descriptor)
    {
        var faceLabel = await _faceRecognitionManager.RecognizeFaceAsync(descriptor.ToFloatArray());

        if (faceLabel == null || faceLabel == Guid.Empty)
        {
            throw new UserFriendlyException("Face recognition failed");
        }

        var member = await _memberRepository.GetAsync(x => x.Id == faceLabel); // Face label is member Id.

        if (member == null)
        {
            throw new UserFriendlyException("Face recognition failed");
        }

        return ObjectMapper.Map<Member, MemberDto>(member);
    }

    /// <summary>
    /// Api to get face descriptor from image.
    /// </summary>
    /// <param name="image"></param>
    /// <returns></returns>
    /// <exception cref="NotImplementedException"></exception>
    public Task<FaceDescriptor?> GetFaceDescriptorAsync(IFormFile image)
    {
        using var imageStream = image.OpenReadStream();
        return _faceRecognitionManager.GetFaceDescriptorAsync(imageStream, image.FileName);
    }
}
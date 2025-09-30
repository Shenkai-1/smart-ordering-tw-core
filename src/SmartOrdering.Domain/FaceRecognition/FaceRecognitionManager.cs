using System;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using SmartOrdering.Members;
using Volo.Abp;
using Volo.Abp.DependencyInjection;

namespace SmartOrdering.FaceRecognition;

public class FaceRecognitionManager : ITransientDependency
{
    // Face API endpoint, route and subscription key
    private readonly string faceApiEndpoint;
    private readonly string faceApiRoute;
    private readonly string subscriptionKey;

    // Inject IMemberRepository
    private readonly IMemberRepository _memberRepository;  

    public FaceRecognitionManager(IMemberRepository memberRepository, IConfiguration configuration)
    {
        _memberRepository = memberRepository;

        // Call face api from url in appsettings.json
        faceApiEndpoint = configuration["FaceApi:Endpoint"]!;
        faceApiRoute = configuration["FaceApi:DetectApi"]!;
        subscriptionKey = configuration["FaceApi:SubscriptionKey"]!;
    }

    public async Task<Guid?> RecognizeFaceAsync(Stream image, string fileName)
    {
        var faceDescriptor = await GetFaceDescriptorAsync(image, fileName);

        if (faceDescriptor == null)
        {
            throw new UserFriendlyException("Face detection failed");
        }

        return await RecognizeFaceAsync(faceDescriptor.ToFloatArray());
    }

    // Compare the incoming descriptor with the stored descriptors
    public async Task<Guid?> RecognizeFaceAsync(float[] incomingDescriptor)
    {
        var allDescriptors = await _memberRepository.GetAllFaceDescriptorsAsync();

        // Load all stored descriptors
        // var allDescriptors = queryable
        //     .Where(m => m.FaceData != null)
        //     .Select(m => new LabeledFaceDescriptors(m.Id, m.FaceData!))
        //     .ToList();

        var bestMatchScore = float.MaxValue;
        Guid? bestMatchMemberCode = null;
        float distanceThreshold = 0.6f; // Example threshold, adjust based on testing

        // Iterate through all stored user descriptors
        foreach (var descriptorRecord in allDescriptors)
        {
            // ReSharper disable once ConditionIsAlwaysTrueOrFalseAccordingToNullableAPIContract
            if(descriptorRecord.Descriptor == null)
            {
                continue;
            }
            
            // Calculate the Euclidean distance between the incoming descriptor and the stored descriptor
            var distance = CalculateEuclideanDistance(incomingDescriptor, descriptorRecord.Descriptor.ToFloatArray());

            // Check if the distance is within the threshold
            if (distance < bestMatchScore && distance <= distanceThreshold)
            {
                bestMatchScore = distance;
                bestMatchMemberCode = descriptorRecord.Label;
            }
        }

        return bestMatchMemberCode; // Return the UserId with the best match, or null if no match
    }

    // Call face api to get face descriptor
    public async Task<FaceDescriptor?> GetFaceDescriptorAsync(Stream imageStream, string fileName)
    {
        if (imageStream == null)
        {
            throw new UserFriendlyException("Image is required");
        }

        // await using var imageStream = image.OpenReadStream();


        // use HttpClient to call face api
        var client = new HttpClient()
        {
            BaseAddress = new Uri(faceApiEndpoint)
        };
        var request = new HttpRequestMessage(HttpMethod.Post, faceApiRoute);
        var content = new MultipartFormDataContent();
        var imageContent = new StreamContent(imageStream);

        // get the file name extension
        // var fileName = image.FileName;
        var fileExtension = Path.GetExtension(fileName);

        // Set the content type to image/jpeg or image/png as appropriate
        imageContent.Headers.ContentType = fileExtension switch
        {
            ".jpg" => new MediaTypeHeaderValue("image/jpeg"),
            ".jpeg" => new MediaTypeHeaderValue("image/jpeg"),
            ".png" => new MediaTypeHeaderValue("image/png"),
            ".gif" => new MediaTypeHeaderValue("image/gif"),
            _ => throw new Exception("Unsupported file type")
        };

        content.Add(imageContent, "image", fileName);
        // Add subscription key to header
        request.Headers.Add("X-Subscription-Key", subscriptionKey);
        request.Content = content;
        var response = await client.SendAsync(request);

        if (!response.IsSuccessStatusCode)
        {
            // throw new UserFriendlyException("Face detection failed");
            return null;
        }

        // Read response from face api and parse it to FaceDescriptors
        var responseContent = await response.Content.ReadAsStringAsync();
        var faceDescriptor = FaceDescriptor.FromJson(responseContent);
        return faceDescriptor;
    }


    // Calculate Euclidean distance between two descriptors
    private float CalculateEuclideanDistance(float[] descriptor1, float[] descriptor2)
    {
        if (descriptor1.Length != descriptor2.Length)
        {
            // throw new ArgumentException("Descriptors must have the same length.");
            
            return float.MaxValue;
        }

        float sum = 0;
        for (var i = 0; i < descriptor1.Length; i++)
        {
            sum += (descriptor1[i] - descriptor2[i]) * (descriptor1[i] - descriptor2[i]);
        }

        return (float)Math.Sqrt(sum);
    }
}
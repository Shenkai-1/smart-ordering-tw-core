using Microsoft.AspNetCore.Http;

namespace SmartOrdering.Dtos;

public interface IHasImageInput
{
    IFormFile? ImageFile { get; set; }
}
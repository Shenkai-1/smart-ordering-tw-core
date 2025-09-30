namespace SmartOrdering.Files;

public class FileBlobOptions
{
    public const string FileBlobSettings = "FileBlob";
    public string RootPath { get; set; } = "/api/file/";
    public string DowndloadPath { get; set; } = "/api/file/download";
    public string UploadPath { get; set; } = "/api/file/upload";
    public string DeletePath { get; set; } = "/api/file/delete";

    // Image view path
    public string ImageViewPath { get; set; } = "/api/file/image";

    public string? GetBlobUrl(string blobName)
    {
        return $"{RootPath}/blob/{blobName}";
    }

    public string? GetDownloadUrl(string blobName)
    {
        return $"{DowndloadPath}/{blobName}";
    }

    public string? GetImageUrl(string blobName)
    {
        // TODO: Make sure blobName is a valid image name.

        return $"{ImageViewPath}/{blobName}";
    }
}
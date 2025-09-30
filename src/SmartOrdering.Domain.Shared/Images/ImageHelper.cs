using System;
using System.IO;
using SkiaSharp;

namespace SmartOrdering.Images;

public static class ImageHelper
{
    public static byte[] ResizeImage(byte[] imageContent, int width, int height)
    {
        using var inputStream = new MemoryStream(imageContent);
        using var skBitmap = SKBitmap.Decode(inputStream);
        // Resize the bitmap
        var resizedBitmap = skBitmap.Resize(new SKImageInfo(width, height), SKSamplingOptions.Default);
        if (resizedBitmap == null)
        {
            throw new InvalidOperationException("Failed to resize the image.");
        }

        using var skImage = SKImage.FromBitmap(resizedBitmap);
        using var outputStream = new MemoryStream();
        // Encode the resized image to PNG format (or any other as required)
        skImage.Encode(SKEncodedImageFormat.Png, 100).SaveTo(outputStream);
        return outputStream.ToArray();
    }
}
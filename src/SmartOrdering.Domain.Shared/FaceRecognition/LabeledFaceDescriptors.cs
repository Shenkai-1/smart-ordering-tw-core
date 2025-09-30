using System;

namespace SmartOrdering.FaceRecognition;

public class LabeledFaceDescriptors
{
    public Guid Label { get; }
    public FaceDescriptor Descriptor { get; }

    // Default constructor for serialization
    public LabeledFaceDescriptors()
    {
        Label = Guid.Empty;
        Descriptor = new FaceDescriptor();
    }

    // Constructor
    public LabeledFaceDescriptors(Guid label, FaceDescriptor descriptor)
    {
        Label = label;
        Descriptor = descriptor;
    }
}
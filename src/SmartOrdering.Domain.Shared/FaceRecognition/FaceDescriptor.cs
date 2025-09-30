using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json;

namespace SmartOrdering.FaceRecognition;

public class FaceDescriptor //List<float[]>
{
    public Dictionary<string, float>? Data { get; set; }

    public FaceDescriptor()
    {
        Data = new Dictionary<string, float>();
    }

    public FaceDescriptor(float[] data)
    {
        Data = new Dictionary<string, float>();
        // assign data to Data with key from 0 -> 127
        for (int i = 0; i < 128; i++)
        {
            Data.Add(i.ToString(), i < data.Length ? data[i] : 0);
        }
    }

    // Method to serialize ModelData to JSON
    public string ToJson()
    {
        // return JsonSerializer.Serialize(Data);
        return JsonConvert.SerializeObject(Data);
    }

    // Method to deserialize JSON to ModelData
    public static FaceDescriptor FromJson(string json)
    {
        return new FaceDescriptor
        {
            // Data = JsonSerializer.Deserialize<Dictionary<string, float>>(json)
            // Use Newtonsoft.Json to deserialize json string
            Data = JsonConvert.DeserializeObject<Dictionary<string, float>>(json)
        };
    }

    // To float array
    public float[] ToFloatArray()
    {
        return Data?.Values.ToArray() ?? [];
    }
}
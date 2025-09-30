using System.Diagnostics;

namespace SmartOdering.HttpApi.Host.FaceRecognition;

public static class NodeJs
{
    public static Process StartFaceRecognitionServer(NodeJsServerOptions? options = default)
    {
        if (options == null)
        {
            options = new NodeJsServerOptions();
        }

        options.NodePath ??= "/Users/lxmanh/.nvm/versions/node/v18.19.0/bin/node"; // Path to Node.js executable
        options.ScriptPath ??= "server.js"; // Path to your Node.js script
        options.WorkingDirectory ??= Path.Combine(Directory.GetCurrentDirectory(), "FaceRecognition");

        var processStartInfo = new ProcessStartInfo
        {
            // Set the path to the Node.js executable
            FileName = options.NodePath,
            // Set the path to the Node.js script
            Arguments = options.ScriptPath,
            // Set the working directory
            WorkingDirectory = options.WorkingDirectory,
            RedirectStandardOutput = options.RedirectStandardOutput,
            RedirectStandardError = options.RedirectStandardError,
            UseShellExecute = options.UseShellExecute,
            CreateNoWindow = options.CreateNoWindow,
        };

        var process = new Process { StartInfo = processStartInfo };
        process.Start();

        // Optionally, capture the output to monitor the Node.js process
        process.OutputDataReceived += (sender, e) => Console.WriteLine(e.Data);
        process.BeginOutputReadLine();

        return process;
    }

    public static void StopNodeJsServer(Process nodeProcess)
    {
        if (!nodeProcess.HasExited)
        {
            nodeProcess.Kill();
        }
    }
}

public class NodeJsServerOptions
{
    public string? NodePath { get; set; }
    public string? ScriptPath { get; set; }
    public string? WorkingDirectory { get; set; }
    public bool RedirectStandardOutput { get; set; } = true;
    public bool RedirectStandardError { get; set; } = true;
    public bool UseShellExecute { get; set; } = false;
    public bool CreateNoWindow { get; set; } = true;
}
using Serilog;
using Serilog.Events;
using SmartOdering.HttpApi.Host.FaceRecognition;
using SmartOrdering.Data;

namespace SmartOdering.HttpApi.Host;

public class Program
{
    public async static Task<int> Main(string[] args)
    {
        Log.Logger = new LoggerConfiguration()
            .WriteTo.Async(c => c.File("Logs/logs.txt"))
            .WriteTo.Async(c => c.Console())
            .CreateBootstrapLogger();

        try
        {
            Log.Information("Starting API host");
            var builder = WebApplication.CreateBuilder(args);
            builder.Host
                .AddAppSettingsSecretsJson()
                .UseAutofac()
                .UseSerilog((context, services, loggerConfiguration) =>
                {
                    loggerConfiguration
#if DEBUG
                        .MinimumLevel.Debug()
#else
                        .MinimumLevel.Information()
#endif
                        .MinimumLevel.Override("Microsoft", LogEventLevel.Information)
                        .MinimumLevel.Override("Microsoft.EntityFrameworkCore", LogEventLevel.Warning)
                        .MinimumLevel.Override("Volo.Abp", LogEventLevel.Warning)
                        .Enrich.FromLogContext()
                        .WriteTo.Async(c => c.File("Logs/logs.txt"))
                        .WriteTo.Async(c => c.Console())
                        // .WriteTo.Async(c => c.AbpStudio(services))
                        ;
                });
            await builder.AddApplicationAsync<SmartOrderingHttpApiHostModule>();
            var app = builder.Build();
            await app.InitializeApplicationAsync();

            // Run migrations
            await app.Services.GetService<SmartOrderingDbMigrationService>()?.MigrateAsync()!;

            // try
            // {
            //     // Start Face Recognition server node.js
            //     // get configuration from appsettings.json
            //     var nodePath = app.Configuration.GetSection("FaceRecognition:NodePath").Value;
            //
            //     Log.Information("Starting Face Recognition server");
            //     var nodeProcess = NodeJs.StartFaceRecognitionServer(new NodeJsServerOptions()
            //     {
            //         NodePath = nodePath
            //     });
            //
            //     // Register a callback for shutdown
            //     var lifetime = app.Services.GetRequiredService<IHostApplicationLifetime>();
            //     lifetime.ApplicationStopping.Register(() =>
            //     {
            //         // This will ensure the Node.js process is stopped when the app is stopping
            //         NodeJs.StopNodeJsServer(nodeProcess);
            //     });
            // }
            // catch (Exception ex)
            // {
            //     Log.Error(ex, "Failed to start Face Recognition server");
            // }

            Log.Information("Starting API host");
            await app.RunAsync();
            return 0;
        }
        catch (Exception ex)
        {
            Log.Fatal(ex, "Host terminated unexpectedly!");
            return 1;
        }
        finally
        {
            Log.CloseAndFlush();
        }
    }
}
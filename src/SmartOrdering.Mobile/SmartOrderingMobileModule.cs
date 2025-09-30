using System;
using Manh.AspNetCore.Mvc.UI.Theme.Basic;
using Manh.AspNetCore.Mvc.UI.Theme.Basic.Bundling;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Logging;
using Microsoft.OpenApi.Models;
using Serilog;
using SmartOrdering.Localization;
using SmartOrdering.Mobile.Localization;
using SmartOrdering.Mobile.MemberIdentity;
using StackExchange.Redis;
using Volo.Abp;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.AntiForgery;
using Volo.Abp.AspNetCore.Mvc.Localization;
using Volo.Abp.AspNetCore.Mvc.UI.Bundling;
using Volo.Abp.AspNetCore.Mvc.UI.Theme.Shared;
using Volo.Abp.AspNetCore.Serilog;
using Volo.Abp.Autofac;
using Volo.Abp.Caching;
using Volo.Abp.Caching.StackExchangeRedis;
using Volo.Abp.Http.Client.IdentityModel;
using Volo.Abp.Localization;
using Volo.Abp.Localization.ExceptionHandling;
using Volo.Abp.Modularity;
using Volo.Abp.UI.Navigation.Urls;
using Volo.Abp.Validation.Localization;
using Volo.Abp.VirtualFileSystem;

// using Yarp.ReverseProxy.Transforms;

namespace SmartOrdering.Mobile;

[DependsOn(
    typeof(AbpAutofacModule),
    typeof(AbpAspNetCoreSerilogModule),
    typeof(AbpHttpClientIdentityModelModule),
    typeof(SmartOrderingHttpApiClientModule),
    typeof(SmartOrderingAspNetCoreMvcUiBasicThemeModule),
    typeof(AbpCachingModule)
)]
public class SmartOrderingMobileModule : AbpModule
{
    public override void PreConfigureServices(ServiceConfigurationContext context)
    {
        var hostingEnvironment = context.Services.GetHostingEnvironment();
        var configuration = context.Services.GetConfiguration();

        context.Services.PreConfigure<AbpMvcDataAnnotationsLocalizationOptions>(options =>
        {
            options.AddAssemblyResource(
                typeof(MobileResource),
                typeof(SmartOrderingMobileModule).Assembly
            );
        });

        // PreConfigure<AbpHttpClientBuilderOptions>(options =>
        // {
        //     options.ProxyClientBuildActions.Add((remoteServiceName, clientBuilder) =>
        //     {
        //         clientBuilder.AddTransientHttpErrorPolicy(
        //             policyBuilder => policyBuilder.WaitAndRetryAsync(3, i => TimeSpan.FromSeconds(Math.Pow(2, i)))
        //         );
        //     });
        // });
    }

    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var hostingEnvironment = context.Services.GetHostingEnvironment();
        var configuration = context.Services.GetConfiguration();

        if (!configuration.GetValue<bool>("App:DisablePII"))
        {
            IdentityModelEventSource.ShowPII = true;
            IdentityModelEventSource.LogCompleteSecurityArtifact = true;
        }

        if (!configuration.GetValue<bool>("AuthServer:RequireHttpsMetadata"))
        {
            Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedProto;
            });
        }

        ConfigureBundles();
        ConfigureUrls(configuration);
        ConfigureAuthentication(context);
        ConfigureVirtualFileSystem(hostingEnvironment);
        ConfigureLocalization();
        // ConfigureReverseProxy(context);
        ConfigureSwagger(context.Services);
        ConfigureAutoApiControllers();

        // Allow SameSite=None for cookies
        context.Services.AddSameSiteCookiePolicy();

        // Disable AntiForgery for the mobile app
        Configure<AbpAntiForgeryOptions>(options => { options.AutoValidate = false; });
        
        // Configure caching
        ConfigureCache(context);
    }

    private void ConfigureCache(ServiceConfigurationContext context)
    {
        // Get the configuration from appsettings.json or another source
        var configuration = context.Services.GetConfiguration();

        // Redis connection string from configuration
        var redisConnectionString = configuration["Redis:Configuration"];
        var redisEnabled = configuration["Redis:IsEnabled"];
        if (string.IsNullOrEmpty(redisEnabled) || bool.Parse(redisEnabled))
        {
            // Check if Redis is available
            var redisAvailable = redisConnectionString != null && CheckRedisAvailability(redisConnectionString);
            if (redisAvailable)
            {
                context.Services.AddStackExchangeRedisCache(options =>
                {
                    var redisConfiguration = configuration["Redis:Configuration"];
                    if (!redisConfiguration.IsNullOrEmpty())
                    {
                        options.Configuration = redisConfiguration;
                    }
                });

                context.Services.Replace(ServiceDescriptor.Singleton<IDistributedCache, AbpRedisCache>());
                
                // Log the successful configuration
                Log.Information("Redis server is available. Configured Redis as the cache provider");
            }
        }
        else
        {
            // Fallback to in-memory caching if Redis is not available
            Configure<AbpDistributedCacheOptions>(options =>
            {
                options.KeyPrefix = "SmartOrdering"; // Prefix for cache keys
            });

            // Log the failure
            Log.Warning("Redis server is not available. Falling back to in-memory caching");
        }
    }
    
    private bool CheckRedisAvailability(string redisConnectionString)
    {
        try
        {
            // Try to connect to Redis using StackExchange.Redis
            var connection = ConnectionMultiplexer.Connect(redisConnectionString);
            var database = connection.GetDatabase();

            // Ping Redis to check availability
            var pingResult = database.Ping();
            return pingResult.TotalMilliseconds >= 0; // Return true if the ping is successful
        }
        catch (Exception)
        {
            // Catch any exception (e.g., connection failure) and return false
            return false;
        }
    }
           
    private void ConfigureLocalization()
    {
        Configure<AbpLocalizationOptions>(options =>
        {
            options.Resources
                .Add<MobileResource>("en")
                .AddBaseTypes(typeof(SmartOrderingResource), typeof(AbpValidationResource))
                .AddVirtualJson("/Localization/Mobile");

            options.DefaultResourceType = typeof(MobileResource);
        });

        Configure<AbpExceptionLocalizationOptions>(options =>
        {
            options.MapCodeNamespace("Mobile", typeof(MobileResource));
        });
    }

    private void ConfigureAutoApiControllers()
    {
        Configure<AbpAspNetCoreMvcOptions>(options =>
        {
            options.ConventionalControllers.Create(typeof(SmartOrderingMobileModule).Assembly);
        });
    }

    private void ConfigureSwagger(IServiceCollection services)
    {
        services.AddAbpSwaggerGen(
            options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo { Title = "Mobile API", Version = "v1" });
                options.DocInclusionPredicate((docName, description) => true);
                options.CustomSchemaIds(type => type.FullName);
            }
        );
    }

    private void ConfigureBundles()
    {
        Configure<AbpBundlingOptions>(options =>
        {
            options.StyleBundles.Configure(
                BasicThemeBundles.Styles.Global,
                bundle => { bundle.AddFiles("/global-styles.css"); }
            );
        });
    }

    private void ConfigureUrls(IConfiguration configuration)
    {
        Configure<AppUrlOptions>(options => { options.Applications["MVC"].RootUrl = configuration["App:SelfUrl"]; });
    }

    private void ConfigureAuthentication(ServiceConfigurationContext context)
    {
        context.Services.AddIdentity<MemberIdentityUser, IdentityRole>()
            .AddUserStore<MemberUserStore>()
            .AddRoleStore<MemberRoleStore>()
            .AddDefaultTokenProviders();

        context.Services.Configure<IdentityOptions>(options =>
        {
            // Default Lockout settings.
            options.Password.RequireDigit = false;
            options.Password.RequireLowercase = false;
            options.Password.RequireNonAlphanumeric = false;
            options.Password.RequireUppercase = false;
            options.Password.RequiredLength = 4;
        });

        // Configure cookie settings for Identity
        context.Services.ConfigureApplicationCookie(options =>
        {
            options.Cookie.Name = "SmartOrderingMobile";
            options.Cookie.HttpOnly = true; // Ensure it's accessible only via HTTP, for security
            options.LoginPath = "/Login"; // Path to login page
            options.LogoutPath = "/Logout"; // Path to logout endpoint
            options.AccessDeniedPath = "/AccessDenied"; // Path for access denied
            options.ExpireTimeSpan = TimeSpan.FromDays(1); // Cookie expiration time
            options.SlidingExpiration = true; // Refresh cookie expiration on activity
        });

        // Configure external authentication
        context.Services.AddAuthorization(options =>
        {
            // options.AddPolicy("Member", policy =>
            //     policy.RequireRole("Member"));
        });

        context.Services.AddSession(options =>
        {
            options.IdleTimeout = TimeSpan.FromMinutes(30); // Optional: Set session timeout
            options.Cookie.HttpOnly = true; // Ensure it's accessible only via HTTP, for security
            options.Cookie.SameSite = SameSiteMode.None; // Allow SameSite=None for cookies
        });
    }


    private void ConfigureVirtualFileSystem(IWebHostEnvironment hostingEnvironment)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<SmartOrderingMobileModule>();

            if (hostingEnvironment.IsDevelopment())
            {
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingMobileModule>(
                    hostingEnvironment.ContentRootPath);
            }
        });
    }


    public override void OnApplicationInitialization(ApplicationInitializationContext context)
    {
        var app = context.GetApplicationBuilder();
        var env = context.GetEnvironment();

        app.UseForwardedHeaders();

        if (env.IsDevelopment())
        {
            app.UseDeveloperExceptionPage();
        }

        app.UseAbpRequestLocalization();

        if (!env.IsDevelopment())
        {
            app.UseErrorPage();
            app.UseHsts();
        }

        app.UseCorrelationId();
        // app.MapAbpStaticAssets();
        app.UseStaticFiles();
        app.UseRouting();
        app.UseAbpSecurityHeaders();
        app.UseAuthentication();
        app.UseSession();

        app.UseSwagger();
        app.UseAbpSwaggerUI(options => { options.SwaggerEndpoint("/swagger/v1/swagger.json", "Mobile API"); });

        app.UseUnitOfWork();
        app.UseDynamicClaims();
        app.UseAuthorization();
        app.UseAuditing();
        app.UseAbpSerilogEnrichers();
        app.UseConfiguredEndpoints(endpoints =>
        {
            // endpoints.MapReverseProxy();

            // Map the health check endpoint
            // endpoints.MapHealthChecks("/hc");
        });
    }
}
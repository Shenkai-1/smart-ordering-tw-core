/*
 * This file is part of the SmartOrdering namespace.
 */

using Microsoft.EntityFrameworkCore;
using SmartOrdering.Localization;
using Volo.Abp;
using Volo.Abp.EntityFrameworkCore.Modeling;

namespace SmartOrdering.EntityFrameworkCore;

/// <summary>
/// Entity configuration for Language entity.
/// </summary>
public static class SmartOrderingDbContextModelBuilderExtensions
{
    public static void ConfigureLanguage(
        this ModelBuilder builder)
    {
        Check.NotNull(builder, nameof(builder));

        // builder.Entity<Language>(b =>
        // {
        //     b.ToTable(SmartOrderingConsts.DbTablePrefix + "Languages", SmartOrderingConsts.DbSchema);
        //     b.ConfigureByConvention();
        //
        //     // Add more configurations here
        //     // ...
        //
        //     b.Property(x => x.Name).IsRequired().HasMaxLength(128);
        //
        //     // Default Indexes
        //     b.HasIndex(x => x.CreationTime);
        //
        //     b.ApplyObjectExtensionMappings();
        // });

        // Configure Language
        builder.Entity<Language>(entity =>
        {
            entity.ToTable(SmartOrderingConsts.DbTablePrefix + "Languages", SmartOrderingConsts.DbSchema);
            entity.ConfigureByConvention();
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(50);
            entity.Property(e => e.DisplayName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.CultureName).IsRequired().HasMaxLength(50);
        });

        // Configure LocalizationText
        builder.Entity<LocalizationText>(entity =>
        {
            entity.ToTable(SmartOrderingConsts.DbTablePrefix + "LocalizationTexts", SmartOrderingConsts.DbSchema);
            entity.ConfigureByConvention();
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Key).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Value).IsRequired();

            entity.HasOne(e => e.Language)
                .WithMany(l => l.LocalizationTexts)
                .HasForeignKey(e => e.LanguageId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
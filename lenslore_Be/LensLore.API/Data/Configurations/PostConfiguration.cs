using LensLore.API.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LensLore.API.Data.Configurations;

public class PostConfiguration : IEntityTypeConfiguration<Post>
{
    public void Configure(EntityTypeBuilder<Post> builder)
    {
        builder.Property(p => p.Title).HasMaxLength(150);
        builder.Property(p => p.City).HasMaxLength(100);
        builder.Property(p => p.Category).HasMaxLength(50);
        builder.Property(p => p.Description).HasMaxLength(4000);
        builder.Property(p => p.Location).HasMaxLength(200);
        builder.Property(p => p.ImageUrl).HasMaxLength(500);
        builder.Property(p => p.PhotographerTip).HasMaxLength(1000);
        builder.Property(p => p.DeviceType).HasMaxLength(50);
        builder.Property(p => p.DeviceModel).HasMaxLength(100);
        builder.Property(p => p.Lens).HasMaxLength(100);
        builder.Property(p => p.Aperture).HasMaxLength(50);
        builder.Property(p => p.ShutterSpeed).HasMaxLength(50);
        builder.Property(p => p.Iso).HasMaxLength(50);

        builder.HasIndex(p => p.City);
        builder.HasIndex(p => p.Category);
        builder.HasIndex(p => p.CreatedAt);

        builder.HasOne(p => p.User)
            .WithMany(u => u.Posts)
            .HasForeignKey(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

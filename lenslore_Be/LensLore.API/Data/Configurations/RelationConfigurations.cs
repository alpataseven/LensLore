using LensLore.API.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LensLore.API.Data.Configurations;

// SQL Server aynı tabloya birden fazla cascade yoluna izin vermez. Bu yüzden beğeni ve kayıtlar
// yalnızca gönderiyle birlikte silinir; kullanıcı silinecekse bu satırlar önce elle silinmelidir.

public class LikeConfiguration : IEntityTypeConfiguration<Like>
{
    public void Configure(EntityTypeBuilder<Like> builder)
    {
        builder.HasKey(l => new { l.UserId, l.PostId });
        builder.HasOne(l => l.Post).WithMany(p => p.Likes).HasForeignKey(l => l.PostId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(l => l.User).WithMany().HasForeignKey(l => l.UserId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class SavedPostConfiguration : IEntityTypeConfiguration<SavedPost>
{
    public void Configure(EntityTypeBuilder<SavedPost> builder)
    {
        builder.HasKey(s => new { s.UserId, s.PostId });
        builder.Property(s => s.Tag).HasMaxLength(20);
        builder.HasOne(s => s.Post).WithMany(p => p.SavedPosts).HasForeignKey(s => s.PostId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(s => s.User).WithMany().HasForeignKey(s => s.UserId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class FollowConfiguration : IEntityTypeConfiguration<Follow>
{
    public void Configure(EntityTypeBuilder<Follow> builder)
    {
        builder.HasKey(f => new { f.FollowerId, f.FollowedId });
        builder.HasOne(f => f.Follower).WithMany(u => u.Following).HasForeignKey(f => f.FollowerId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(f => f.Followed).WithMany(u => u.Followers).HasForeignKey(f => f.FollowedId).OnDelete(DeleteBehavior.Restrict);
    }
}

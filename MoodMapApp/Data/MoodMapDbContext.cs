using Microsoft.EntityFrameworkCore;
using MoodMapApp.Models;

namespace MoodMapApp.Data;

public class MoodMapDbContext : DbContext
{
    public MoodMapDbContext(DbContextOptions<MoodMapDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<MoodCheckin> MoodCheckins { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Nickname).HasMaxLength(50);
            entity.Property(e => e.CountryCode).HasMaxLength(2);
            entity.HasIndex(e => e.CountryCode);
        });

        modelBuilder.Entity<MoodCheckin>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.CountryCode).HasMaxLength(2).IsRequired();
            entity.Property(e => e.Tag).HasMaxLength(40);
            entity.Property(e => e.MoodValue).IsRequired();
            entity.HasIndex(e => e.CreatedAt);
            entity.HasIndex(e => e.CountryCode);
            entity.HasIndex(e => new { e.CountryCode, e.CreatedAt });

            entity.HasOne(e => e.User)
                .WithMany(u => u.MoodCheckins)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}

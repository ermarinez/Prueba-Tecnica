using Microsoft.EntityFrameworkCore;
using UserExplorer.Domain.Entities;

namespace UserExplorer.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);

            entity.Property(u => u.Id)
                .ValueGeneratedNever();

            entity.Property(u => u.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(u => u.Email)
                .IsRequired()
                .HasMaxLength(150);

            entity.HasIndex(u => u.Email)
                .IsUnique()
                .HasDatabaseName("IX_Users_Email");

            entity.Property(u => u.Phone)
                .HasMaxLength(20);

            entity.Property(u => u.Company)
                .HasMaxLength(100);

            entity.Property(u => u.City)
                .HasMaxLength(100);

            entity.Property(u => u.CreatedAt)
                .IsRequired();
        });
    }
}

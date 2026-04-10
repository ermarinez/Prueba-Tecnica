namespace UserExplorer.Domain.Entities;

public class User
{
    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string? Phone { get; private set; }
    public string? Company { get; private set; }
    public string? City { get; private set; }
    public DateTime CreatedAt { get; private set; }

    // EF Core requires a parameterless constructor
    private User() { }

    public static User Create(string name, string email, string? phone, string? company, string? city)
    {
        return new User
        {
            Id = Guid.NewGuid(),
            Name = name,
            Email = email,
            Phone = phone,
            Company = company,
            City = city,
            CreatedAt = DateTime.UtcNow
        };
    }

    public void Update(string name, string email, string? phone, string? company, string? city)
    {
        Name = name;
        Email = email;
        Phone = phone;
        Company = company;
        City = city;
    }
}

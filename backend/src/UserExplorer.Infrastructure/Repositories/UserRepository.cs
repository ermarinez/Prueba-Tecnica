using Microsoft.EntityFrameworkCore;
using UserExplorer.Application.DTOs;
using UserExplorer.Application.Interfaces;
using UserExplorer.Domain.Entities;
using UserExplorer.Domain.Exceptions;
using UserExplorer.Infrastructure.Data;

namespace UserExplorer.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _context;

    public UserRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<UserResponseDto>> GetPagedAsync(UserQueryParams query, CancellationToken ct = default)
    {
        // Start with IQueryable — no query executed yet
        IQueryable<User> q = _context.Users.AsNoTracking();

        // Apply filters dynamically; SQL only runs once at the end
        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.ToLower();
            q = q.Where(u =>
                u.Name.ToLower().Contains(term) ||
                u.Email.ToLower().Contains(term));
        }

        if (!string.IsNullOrWhiteSpace(query.City))
            q = q.Where(u => u.City != null && u.City.ToLower().Contains(query.City.ToLower()));

        if (!string.IsNullOrWhiteSpace(query.Company))
            q = q.Where(u => u.Company != null && u.Company.ToLower().Contains(query.Company.ToLower()));

        var totalCount = await q.CountAsync(ct);

        var items = await q
            .OrderByDescending(u => u.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(u => new UserResponseDto(u.Id, u.Name, u.Email, u.Phone, u.Company, u.City, u.CreatedAt))
            .ToListAsync(ct); // Single SQL call executed here

        return new PagedResult<UserResponseDto>(items, totalCount, query.Page, query.PageSize);
    }

    public async Task<UserResponseDto?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await _context.Users
            .AsNoTracking()
            .Where(u => u.Id == id)
            .Select(u => new UserResponseDto(u.Id, u.Name, u.Email, u.Phone, u.Company, u.City, u.CreatedAt))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<UserResponseDto> CreateAsync(UserCreateDto dto, CancellationToken ct = default)
    {
        var user = User.Create(dto.Name, dto.Email, dto.Phone, dto.Company, dto.City);
        _context.Users.Add(user);
        await _context.SaveChangesAsync(ct);
        return new UserResponseDto(user.Id, user.Name, user.Email, user.Phone, user.Company, user.City, user.CreatedAt);
    }

    public async Task<UserResponseDto> UpdateAsync(Guid id, UserUpdateDto dto, CancellationToken ct = default)
    {
        var user = await _context.Users.FindAsync([id], ct)
            ?? throw new UserNotFoundException(id);

        user.Update(dto.Name, dto.Email, dto.Phone, dto.Company, dto.City);
        await _context.SaveChangesAsync(ct);
        return new UserResponseDto(user.Id, user.Name, user.Email, user.Phone, user.Company, user.City, user.CreatedAt);
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var user = await _context.Users.FindAsync([id], ct)
            ?? throw new UserNotFoundException(id);

        _context.Users.Remove(user);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<bool> EmailExistsAsync(string email, Guid? excludeId = null, CancellationToken ct = default)
    {
        IQueryable<User> q = _context.Users.AsNoTracking()
            .Where(u => u.Email.ToLower() == email.ToLower());

        if (excludeId.HasValue)
            q = q.Where(u => u.Id != excludeId.Value);

        return await q.AnyAsync(ct);
    }

    public async Task<FilterOptionsDto> GetFilterOptionsAsync(CancellationToken ct = default)
    {
        var cities = await _context.Users
            .AsNoTracking()
            .Where(u => u.City != null && u.City != "")
            .Select(u => u.City!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync(ct);

        var companies = await _context.Users
            .AsNoTracking()
            .Where(u => u.Company != null && u.Company != "")
            .Select(u => u.Company!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync(ct);

        return new FilterOptionsDto(cities, companies);
    }
}

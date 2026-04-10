using UserExplorer.Application.DTOs;

namespace UserExplorer.Application.Interfaces;

public interface IUserRepository
{
    Task<PagedResult<UserResponseDto>> GetPagedAsync(UserQueryParams query, CancellationToken ct = default);
    Task<UserResponseDto?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<UserResponseDto> CreateAsync(UserCreateDto dto, CancellationToken ct = default);
    Task<UserResponseDto> UpdateAsync(Guid id, UserUpdateDto dto, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, Guid? excludeId = null, CancellationToken ct = default);
    Task<FilterOptionsDto> GetFilterOptionsAsync(CancellationToken ct = default);
}

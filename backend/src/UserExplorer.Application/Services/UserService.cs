using FluentValidation;
using UserExplorer.Application.DTOs;
using UserExplorer.Application.Interfaces;
using UserExplorer.Domain.Exceptions;

namespace UserExplorer.Application.Services;

public class UserService
{
    private readonly IUserRepository _repository;
    private readonly IValidator<UserCreateDto> _createValidator;
    private readonly IValidator<UserUpdateDto> _updateValidator;

    public UserService(
        IUserRepository repository,
        IValidator<UserCreateDto> createValidator,
        IValidator<UserUpdateDto> updateValidator)
    {
        _repository = repository;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    public async Task<PagedResult<UserResponseDto>> GetUsersAsync(UserQueryParams query, CancellationToken ct = default)
    {
        var pageSize = Math.Min(query.PageSize, 100);
        var normalizedQuery = query with { PageSize = pageSize };
        return await _repository.GetPagedAsync(normalizedQuery, ct);
    }

    public async Task<UserResponseDto> GetUserByIdAsync(Guid id, CancellationToken ct = default)
    {
        var user = await _repository.GetByIdAsync(id, ct);
        if (user is null)
            throw new UserNotFoundException(id);
        return user;
    }

    public async Task<UserResponseDto> CreateUserAsync(UserCreateDto dto, CancellationToken ct = default)
    {
        dto = dto with
        {
            Name    = dto.Name.Trim(),
            Email   = dto.Email.Trim().ToLowerInvariant(),
            Phone   = dto.Phone?.Trim(),
            Company = dto.Company?.Trim(),
            City    = dto.City?.Trim(),
        };

        var validation = await _createValidator.ValidateAsync(dto, ct);
        if (!validation.IsValid)
            throw new ValidationException(validation.Errors);

        if (await _repository.EmailExistsAsync(dto.Email, null, ct))
            throw new DuplicateEmailException(dto.Email);

        return await _repository.CreateAsync(dto, ct);
    }

    public async Task<UserResponseDto> UpdateUserAsync(Guid id, UserUpdateDto dto, CancellationToken ct = default)
    {
        dto = dto with
        {
            Name    = dto.Name.Trim(),
            Email   = dto.Email.Trim().ToLowerInvariant(),
            Phone   = dto.Phone?.Trim(),
            Company = dto.Company?.Trim(),
            City    = dto.City?.Trim(),
        };

        var validation = await _updateValidator.ValidateAsync(dto, ct);
        if (!validation.IsValid)
            throw new ValidationException(validation.Errors);

        if (await _repository.EmailExistsAsync(dto.Email, id, ct))
            throw new DuplicateEmailException(dto.Email);

        return await _repository.UpdateAsync(id, dto, ct);
    }

    public async Task DeleteUserAsync(Guid id, CancellationToken ct = default)
    {
        await _repository.DeleteAsync(id, ct);
    }

    public Task<FilterOptionsDto> GetFilterOptionsAsync(CancellationToken ct = default)
        => _repository.GetFilterOptionsAsync(ct);
}

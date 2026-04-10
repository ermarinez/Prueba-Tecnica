namespace UserExplorer.Application.DTOs;

public sealed record UserResponseDto(
    Guid Id,
    string Name,
    string Email,
    string? Phone,
    string? Company,
    string? City,
    DateTime CreatedAt
);

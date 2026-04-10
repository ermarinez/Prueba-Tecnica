namespace UserExplorer.Application.DTOs;

public sealed record UserUpdateDto(
    string Name,
    string Email,
    string? Phone,
    string? Company,
    string? City
);

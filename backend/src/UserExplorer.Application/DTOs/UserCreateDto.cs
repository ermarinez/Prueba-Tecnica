namespace UserExplorer.Application.DTOs;

public sealed record UserCreateDto(
    string Name,
    string Email,
    string? Phone,
    string? Company,
    string? City
);

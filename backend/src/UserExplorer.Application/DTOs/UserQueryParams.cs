namespace UserExplorer.Application.DTOs;

public sealed record UserQueryParams
{
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
    public string? Search { get; init; }
    public string? City { get; init; }
    public string? Company { get; init; }
}

namespace UserExplorer.Application.DTOs;

public record FilterOptionsDto(
    IReadOnlyList<string> Cities,
    IReadOnlyList<string> Companies
);

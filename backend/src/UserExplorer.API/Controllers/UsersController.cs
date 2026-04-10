using Microsoft.AspNetCore.Mvc;
using UserExplorer.Application.DTOs;
using UserExplorer.Application.Services;

namespace UserExplorer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly UserService _userService;

    public UsersController(UserService userService)
    {
        _userService = userService;
    }

    /// <summary>
    /// Returns a paginated list of users. page and pageSize are required. pageSize is capped at 100.
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetUsers(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null,
        [FromQuery] string? city = null,
        [FromQuery] string? company = null,
        CancellationToken ct = default)
    {
        if (page < 1)
            return BadRequest(new { title = "Invalid parameter", detail = "'page' must be >= 1." });

        if (pageSize < 1 || pageSize > 100)
            return BadRequest(new { title = "Invalid parameter", detail = "'pageSize' must be between 1 and 100." });

        var query = new UserQueryParams
        {
            Page = page,
            PageSize = pageSize,
            Search = search,
            City = city,
            Company = company
        };

        var result = await _userService.GetUsersAsync(query, ct);
        return Ok(result);
    }

    [HttpGet("options")]
    public async Task<IActionResult> GetFilterOptions(CancellationToken ct = default)
    {
        var options = await _userService.GetFilterOptionsAsync(ct);
        return Ok(options);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetUser(Guid id, CancellationToken ct = default)
    {
        var user = await _userService.GetUserByIdAsync(id, ct);
        return Ok(user);
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser([FromBody] UserCreateDto dto, CancellationToken ct = default)
    {
        var created = await _userService.CreateUserAsync(dto, ct);
        return CreatedAtAction(nameof(GetUser), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateUser(Guid id, [FromBody] UserUpdateDto dto, CancellationToken ct = default)
    {
        var updated = await _userService.UpdateUserAsync(id, dto, ct);
        return Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteUser(Guid id, CancellationToken ct = default)
    {
        await _userService.DeleteUserAsync(id, ct);
        return NoContent();
    }
}

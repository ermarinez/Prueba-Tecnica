using System.Net;
using System.Text.Json;
using FluentValidation;
using UserExplorer.Domain.Exceptions;

namespace UserExplorer.API.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException ex)
        {
            context.Response.StatusCode = (int)HttpStatusCode.BadRequest;
            context.Response.ContentType = "application/json";

            var errors = ex.Errors
                .GroupBy(e => e.PropertyName)
                .ToDictionary(
                    g => g.Key,
                    g => g.Select(e => e.ErrorMessage).ToArray()
                );

            var body = JsonSerializer.Serialize(new
            {
                title = "Validation failed",
                status = 400,
                errors
            });

            await context.Response.WriteAsync(body);
        }
        catch (UserNotFoundException ex)
        {
            context.Response.StatusCode = (int)HttpStatusCode.NotFound;
            context.Response.ContentType = "application/json";

            var body = JsonSerializer.Serialize(new
            {
                title = "Resource not found",
                status = 404,
                detail = ex.Message
            });

            await context.Response.WriteAsync(body);
        }
        catch (DuplicateEmailException ex)
        {
            context.Response.StatusCode = (int)HttpStatusCode.Conflict;
            context.Response.ContentType = "application/json";

            var body = JsonSerializer.Serialize(new
            {
                title = "Duplicate email",
                status = 409,
                detail = ex.Message
            });

            await context.Response.WriteAsync(body);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception");

            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
            context.Response.ContentType = "application/json";

            var body = JsonSerializer.Serialize(new
            {
                title = "An unexpected error occurred",
                status = 500
            });

            await context.Response.WriteAsync(body);
        }
    }
}

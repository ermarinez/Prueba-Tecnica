using FluentValidation;
using UserExplorer.Application.DTOs;

namespace UserExplorer.Application.Validators;

public class UserCreateValidator : AbstractValidator<UserCreateDto>
{
    public UserCreateValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("El nombre es obligatorio.")
            .MaximumLength(100).WithMessage("El nombre no puede superar los 100 caracteres.")
            .Matches(@"^\D+$").WithMessage("El nombre no puede contener números.");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("El correo electrónico es obligatorio.")
            .MaximumLength(150).WithMessage("El correo electrónico no puede superar los 150 caracteres.")
            .EmailAddress().WithMessage("El correo electrónico no tiene un formato válido.");

        RuleFor(x => x.Phone)
            .MaximumLength(20).WithMessage("El teléfono no puede superar los 20 caracteres.")
            .Matches(@"^\+?[\d\s\-()+]+$").WithMessage("El teléfono contiene caracteres no permitidos.")
            .When(x => !string.IsNullOrEmpty(x.Phone));

        RuleFor(x => x.Company)
            .MaximumLength(100).WithMessage("La empresa no puede superar los 100 caracteres.")
            .When(x => !string.IsNullOrEmpty(x.Company));

        RuleFor(x => x.City)
            .MaximumLength(100).WithMessage("La ciudad no puede superar los 100 caracteres.")
            .When(x => !string.IsNullOrEmpty(x.City));
    }
}

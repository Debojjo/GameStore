using System.ComponentModel.DataAnnotations;

namespace GameStore.API.Dtos;

public record CreateGameDto(
    [Required] [StringLength(40)] string Name,
    [Range(1, 50)] int GenreId,
    [Range(1, 10000)] decimal Price,
    DateOnly ReleaseDate
);
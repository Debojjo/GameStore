namespace GameStore.API.Dtos;

// A DTO is a contract between the client and server since it represents a shared agreement with how the data will be transfered and used.

public record GameDto(
    int Id,
    string Name,
    string Genre,
    decimal Price,
    DateOnly ReleaseDate
);
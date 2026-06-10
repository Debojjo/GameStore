using GameStore.API.Models;
using Microsoft.EntityFrameworkCore;

namespace GameStore.API.Data;

public static class DataExtensions
{
    public static void MigrateDb(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var dbcontext = scope.ServiceProvider.GetRequiredService<GameStoreContext>();
        dbcontext.Database.Migrate();
    }

    public static void AddGameStoreDb(this WebApplicationBuilder builder)
    {
        var connString = builder.Configuration.GetConnectionString("GameStore");

        // DbContext has a scoped lifetime bcs it ensures that a new instance of Dbcontext is created per request.DB Connections are limited and expensive.Not thread safe , avoids concurrency issues and makes it manage transactions and data consistency.
        
        builder.Services.AddScoped<GameStoreContext>();

        builder.Services.AddSqlite<GameStoreContext>(
            connString,
            optionsAction: options => options.UseSeeding((context, _) =>
            {
                if (!context.Set<Genres>().Any())
                {
                    context.Set<Genres>().AddRange(
                        new Genres { Name = "Fighting" },
                        new Genres { Name = "RPG" },
                        new Genres { Name = "Platformer" },
                        new Genres { Name = "Racing" },
                        new Genres { Name = "Sports" }
                    );

                    context.SaveChanges();
                }
            })
        );
    }

}
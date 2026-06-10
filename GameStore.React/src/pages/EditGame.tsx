import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GamesClient from '../clients/GamesClient';
import GenresClient from '../clients/GenresClient';
import type { GameDetails } from '../models/GameDetails';
import type{ Genre } from '../models/Genre';

const DEFAULT_IMAGE_URI = 'https://placehold.co/100';

const EditGame: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [game, setGame] = useState<GameDetails | null>(null);
    const [genres, setGenres] = useState<Genre[] | null>(null);
    const [title, setTitle] = useState<string>('');
    const [loadingErrorList, setLoadingErrorList] = useState<string[]>([]);
    const [errorList, setErrorList] = useState<string[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const gamesClient = new GamesClient();
            const genresClient = new GenresClient();
            try {
                if (id) {
                    const gameData = await gamesClient.getGameAsync(id);
                    setGame(gameData);
                    setTitle(`Edit ${gameData.name}`);
                } else {
                    setGame({
                        id: '',
                        name: '',
                        genreId: null,
                        price: 0,
                        releaseDate: new Date().toISOString().split('T')[0],
                        description: '',
                        imageUri: DEFAULT_IMAGE_URI,
                    });
                    setTitle('New Game');
                }
                const genresData = await genresClient.getGenresAsync();
                setGenres(genresData);
            } catch (error: unknown) {
                if (error instanceof Error) {
                    setLoadingErrorList([error.message]);
                } else {
                    setLoadingErrorList(['An unknown error occurred']);
                }
            }
        };
        fetchData();
    }, [id]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!game) return;
        setErrorList([]);
        const gamesClient = new GamesClient();
        let result;
        if (!id) {
            result = await gamesClient.addGameAsync(game);
        } else {
            game.id = id;
            result = await gamesClient.updateGameAsync(game);
        }
        if (result.succeeded) {
            navigate('/');
        } else {
            setErrorList(result.errors);
        }
    };

    const handleInputChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target;
        setGame((prevGame) => ({
            ...prevGame!,
            [name]: name === 'price' ? parseFloat(value) : value,
        }));
    };

    if (loadingErrorList.length > 0) {
        return (
            <div>
                {loadingErrorList.map((error, index) => (
                    <div key={index} className="error-banner">{error}</div>
                ))}
            </div>
        );
    }

    if (!genres || !game) {
        return (
            <div className="empty-state">
                <p>Loading…</p>
            </div>
        );
    }

    return (
        <div>
            <div className="form-card" style={{ maxWidth: 520 }}>
                <h2 className="form-title">{title}</h2>

                {errorList.length > 0 && (
                    <div style={{ marginBottom: '1.25rem' }}>
                        {errorList.map((error, index) => (
                            <div key={index} className="error-banner">{error}</div>
                        ))}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="name" className="form-label">Name</label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={game.name}
                                onChange={handleInputChange}
                                className="form-input"
                                placeholder="e.g. Hollow Knight"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="genre" className="form-label">Genre</label>
                            <select
                                id="genre"
                                name="genreId"
                                value={game.genreId || ''}
                                onChange={handleInputChange}
                                className="form-input"
                                required
                            >
                                <option value="">Select a genre</option>
                                {genres.map((genre) => (
                                    <option key={genre.id} value={genre.id}>{genre.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="price" className="form-label">Price ($)</label>
                            <input
                                id="price"
                                name="price"
                                type="number"
                                value={game.price}
                                onChange={handleInputChange}
                                className="form-input"
                                placeholder="0.00"
                                required
                                min="1"
                                max="100"
                                step="0.01"
                            />
                        </div>

                        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                            <label htmlFor="releaseDate" className="form-label">Release Date</label>
                            <input
                                id="releaseDate"
                                name="releaseDate"
                                type="date"
                                value={game.releaseDate}
                                onChange={handleInputChange}
                                className="form-input"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            Save Game
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditGame;

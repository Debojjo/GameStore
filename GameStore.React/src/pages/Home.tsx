import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import GamesClient from '../clients/GamesClient';
import type { GameSummary } from '../models/GameSummary';
import DeleteGameModal from '../components/DeleteGameModal';

const PlusIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);
const PencilIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);
const TrashIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
    </svg>
);
const GridIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
    </svg>
);

const Home: React.FC = () => {
    const [games, setGames] = useState<GameSummary[]>([]);
    const [loadingErrorList, setLoadingErrorList] = useState<string[]>([]);
    const [errorList, setErrorList] = useState<string[]>([]);
    const [gameToDelete, setGameToDelete] = useState<GameSummary | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const fetchGames = useCallback(async () => {
        const client = new GamesClient();
        try {
            setIsLoading(true);
            const response = await client.getGamesAsync();
            setGames(response);
            setLoadingErrorList([]);
        } catch (error: unknown) {
            if (error instanceof Error) {
                setLoadingErrorList([error.message]);
            } else {
                setLoadingErrorList(['An unknown error occurred']);
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        document.title = 'Game Store';
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchGames();
    }, [fetchGames]);

    useEffect(() => {
        if (!gameToDelete) return;

        const modalElement = document.getElementById(`deleteModal-${gameToDelete.id}`);
        if (!modalElement || !window.bootstrap) {
            console.error('Bootstrap modal element or Bootstrap JS not found');
            return;
        }

        const modal = new window.bootstrap.Modal(modalElement);

        const handleModalHide = () => setGameToDelete(null);
        modalElement.addEventListener('hidden.bs.modal', handleModalHide);
        modal.show();

        return () => {
            modalElement.removeEventListener('hidden.bs.modal', handleModalHide);
        };
    }, [gameToDelete]);

    const handleDelete = async (gameId: string) => {
        setErrorList([]);
        const client = new GamesClient();
        try {
            const result = await client.deleteGameAsync(gameId);
            if (result.succeeded) {
                setGameToDelete(null);
                fetchGames();
            } else {
                setErrorList(result.errors);
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                setErrorList([error.message]);
            } else {
                setErrorList(['An unknown error occurred']);
            }
        }
    };

    if (isLoading) {
        return (
            <div className="empty-state">
                <p>Loading games…</p>
            </div>
        );
    }

    if (loadingErrorList.length > 0) {
        return (
            <div>
                <div className="list-header">
                    <span className="list-title">Your library</span>
                    <Link className="btn-primary" to="/editgame" role="button" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <PlusIcon /> New Game
                    </Link>
                </div>
                {loadingErrorList.map((error, index) => (
                    <div key={index} className="error-banner">
                        {error}
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div>
            <div className="list-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="list-title">Your library</span>
                    {games.length > 0 && (
                        <span className="game-count">{games.length} {games.length === 1 ? 'game' : 'games'}</span>
                    )}
                </div>
                <Link className="btn-primary" to="/editgame" role="button" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <PlusIcon /> New Game
                </Link>
            </div>

            {errorList.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                    {errorList.map((error, index) => (
                        <div key={index} className="error-banner">{error}</div>
                    ))}
                </div>
            )}

            {games.length === 0 ? (
                <div className="empty-state">
                    <GridIcon />
                    <p>No games yet. Add your first one.</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="game-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Genre</th>
                                <th style={{ textAlign: 'right' }}>Price</th>
                                <th>Release Date</th>
                                <th style={{ width: 80 }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {games.map((game) => (
                                <tr key={game.id}>
                                    <td><span className="game-name">{game.name}</span></td>
                                    <td><span className="genre-badge">{game.genre}</span></td>
                                    <td style={{ textAlign: 'right' }}><span className="price">${game.price}</span></td>
                                    <td><span className="date">{game.releaseDate}</span></td>
                                    <td>
                                        <div className="actions">
                                            <Link className="btn-icon edit" to={`/editgame/${game.id}`} role="button" title="Edit game">
                                                <PencilIcon />
                                            </Link>
                                            <button className="btn-icon delete" onClick={() => setGameToDelete(game)} title="Delete game">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {gameToDelete && (
                <DeleteGameModal game={gameToDelete} onDelete={handleDelete} />
            )}
        </div>
    );
};

export default Home;

import React from 'react';
import type { GameSummary } from '../models/GameSummary';

interface DeleteGameModalProps {
    game: GameSummary;
    onDelete: (gameId: string) => void;
    // FIX: Added onCancel so the parent can reset gameToDelete state when the
    // modal is dismissed — without this, clicking Cancel closes the Bootstrap
    // modal DOM but leaves gameToDelete set, causing the modal to reappear.
    onCancel: () => void;
}

const DeleteGameModal: React.FC<DeleteGameModalProps> = ({ game, onDelete, onCancel }) => {
    const modalId = `deleteModal-${game.id}`;

    return (
        <div
            className="modal fade"
            id={modalId}
            tabIndex={-1}
            aria-labelledby={`${modalId}-label`}
            aria-hidden="true"
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content modal-card">
                    <div className="modal-header">
                        <h5 className="modal-title" id={`${modalId}-label`}>
                            Delete game?
                        </h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            data-bs-dismiss="modal"
                            aria-label="Close"
                            onClick={onCancel}
                        />
                    </div>

                    <div className="modal-body">
                        <p>
                            <strong>{game.name}</strong> will be permanently removed.
                            This can't be undone.
                        </p>
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn-secondary"
                            data-bs-dismiss="modal"
                            onClick={onCancel}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="btn-danger"
                            onClick={() => onDelete(game.id)}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteGameModal;

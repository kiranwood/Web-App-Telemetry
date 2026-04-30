import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

const LEADERBOARD_LIMIT = 10;

export default function Leaderboard({ currentUserId }) {
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, "users"), orderBy("highScore", "desc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id, ...doc.data()
            }));

            setLeaders(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="User-card">
                <h2 className="card-title">Leaderboard</h2>
                <div className="card-loading">
                    <div className="spinner" />
                </div>
            </div>
        )
    }

    return (
        <div className="User-card">
            <div className="card-header">
                <h2 className="card-title">Leaderboard</h2>
                <div className="card-badge">Top { LEADERBOARD_LIMIT }</div>
            </div>

            {leaders.length === 0 ? (
                <p>No Scores Yet :)</p>
            ) : (
                <div className="User-list">
                    {leaders.map((player, index) => {
                        const isCurrentUser = player.id === currentUserId;
                        const rankClass =
                            index === 0 ? "golden" : index === 1 ? "silver" : index === 2 ? "bronze" : "";

                        return (
                            <div key={player.id} className={`User-row ${isCurrentUser ? "is-you" : ""}`}>
                                <span className={`rank ${rankClass}`}>
                                    {index + 1}
                                </span>

                                <div className="User-info">
                                    <span className="User-name">
                                        {player.displayName || "Anonymous"}
                                        {isCurrentUser && <span className="you-tag">YOU</span>}
                                    </span>
                                </div>

                                <div className="User-stats">
                                    <span className="User-score">{player.highScore ?? 0}</span>
                                    <span className="User-games">{player.gamesPlayed ?? 0}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )} 
        </div>
    )
}
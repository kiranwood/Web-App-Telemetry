import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot, doc } from "firebase/firestore";
import { db } from "../firebase";

import Leaderboard from "./Leaderboard";
import { subscribe } from "firebase/data-connect";

export default function UserPortal( user ) {

    const [userData, setUserData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userRef = doc(db, "users", user.user.uid);
        const unsubscribe = onSnapshot(userRef, (snapshot) => {
                    if (snapshot.exists()) {
                        setUserData(snapshot.data());
                    }
        })

        setLoading(false);
    
        return () => unsubscribe();
    }, [user.user.uid]);
    
    // Loading Screen
    if (loading) {
        return (
            <>
                <div className="User-card">
                    <h2 className="card-title">User</h2>
                    <div className="card-loading">
                        <div className="spinner"/>
                    </div>
                </div>

                <Leaderboard />
            </>
        )
    }

    // User info
    return (
        <>
            <div className="User-card">
                <div className="card-header">
                    <h2 className="card-title">User</h2>
                </div>

                <div className="User-list">
                    <div className="User-row">
                        <p>Username: </p>
                        <span className="User-name">
                            {userData.displayName || user.user.email.split("@")[0]}
                        </span>
                    </div>

                    <div className="User-row">
                        <p>Email: </p>
                        <span className="User-name">
                            {user.user.email || "??"}
                        </span>
                    </div>
                
                    <div className="User-row">
                        <>High Score: </>
                        <span>{userData.highScore ?? 0}</span>
                        
                    </div>

                    <div className="User-row">
                        <p>Games Played: </p>
                        <span>{userData.gamesPlayed ?? 0}</span>
                    </div>
                </div>
                
                
            </div>

            <Leaderboard currentUserId={user.user.uid}/>
        </>
    )
}
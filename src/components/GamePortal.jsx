import { useState, useEffect, useRef, useCallback } from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, onSnapshot } from "firebase/firestore"; 

const GAME_URL = import.meta.env.VITE_GAME_URL || null;
const FIREBASE_PROJECT_ID = import.meta.env.VITE_FIREBASE_PROJECT_ID || null;

export default function GamePortal({ user }) {

    const iframeRef = useRef(null);
    const retryTimer = useRef(null);
    const authAcknowledged = useRef(null);
    
    const [userData, setUserData] = useState(null);
    const [gameLoaded, setGameLoaded] = useState(false);
    const [activeTab, setActiveTab] = useState("game");
    
    // Gets user data
    useEffect(() => {
        const userRef = doc(db, "users", user.uid);
        const unsubscribe = onSnapshot(userRef, (snapshot) => {
                    if (snapshot.exists()) {
                        setUserData(snapshot.data());
                    }
        })
    
        return () => unsubscribe();
    }, [user.uid]);
    
    // Sends user authorization to game
    const sendAuthToGame = useCallback(async () => {
        
        // Returns if already acknowledged or no user
        if (!iframeRef.current?.contentWindow || !user || authAcknowledged.current) return;
        
        try {
            // Get payload
            const idToken = await user.getIdToken();
            const payload = {
                type: "firebase-auth",
                uid: user.uid,
                displayName: user.displayName || user.email.split("@")[0] || "Player",
                idToken,
                projectId: FIREBASE_PROJECT_ID
            };
            
            // Send auth to iframe
            iframeRef.current.contentWindow.postMessage(payload, "*");
            console.log("Auth token sent to iframe... waiting for ack");
        } catch (err) {
            console.error("Failed to send auth...", err);
        }
    })

    // Adds message event listener
    useEffect(() => {
        const handleMessage = (event) => {

            // Auth acknowledgment
            if (event.data?.type === "firebase-auth-ack") {
                console.log("Game acknowledgment successful");
                authAcknowledged.current = true;
                
                // Resets timer
                if (retryTimer.current) {
                    clearInterval(retryTimer.current);
                    retryTimer.current = null;
                }
            }
        };

        // Adds listener to window
        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, []);

    // Loads game
    const handleGameLoaded = useCallback(() => {

        setGameLoaded(true);
        authAcknowledged.current = false;
        sendAuthToGame();

        // Retries if every 2 seconds
        retryTimer.current = setInterval(sendAuthToGame, 2000);

        // Runs after 30 seconds
        setTimeout(() => {
            if (retryTimer.current) {
                // Clears timer
                clearInterval(retryTimer.current);
                retryTimer.current = null;

                // Auth not acknowledged
                if (!authAcknowledged.current) {
                    console.warn("Game never acknowledged auth after 30s. Did you put the FirebaseManager in the scene?")
                }
            }
        }, 30000);
    }, [sendAuthToGame]);

    // Shows game to user
    return (
        <>
            <div className="game-area">
                <iframe
                    ref={iframeRef}
                    src={GAME_URL}
                    title="Sponder Bird"
                    className={`game-frame ${gameLoaded ? "visible" : "hidden"}`}
                    width={1000}
                    height={700}
                    allow="fullscreen"
                    onLoad={handleGameLoaded}
                    />
            </div>
        </>
    )
}
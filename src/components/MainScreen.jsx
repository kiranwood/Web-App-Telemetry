import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase";
import { collection, query, orderBy, limit, doc, onSnapshot, getDoc} from "firebase/firestore";

import UserPortal from "./UserPortal";
import GamePortal from "./GamePortal";
import AdminPortal from "./AdminPortal";

export default function MainScreen( user ) {

    const [currentPage, setCurrentPage] = useState("User"); // Current page on screen
    const [isAdmin, setIsAdmin] = useState(false);
    
    // Checks if current user is an admin
    useEffect(() => {
        const ref = doc(db, "admin", "admin check");
        const unsubscribe = onSnapshot(ref, (snapshot) => {
            setIsAdmin(true);
        })
    }, []);

    // Signs out user
    const handleSignout = async () => {
        try {
            await signOut(auth);
        } catch (err) {
            console.log("Sign out error: ", err);
        }
    }

    return (
        <>
            <div className="portal-header">
                <div className="card-panel">
                    <button onClick={() => setCurrentPage("User")} className="tab">Users</button>
                    <button onClick={() => setCurrentPage("Game")} className="tab">Play Game</button>
                    { isAdmin==true ? <button onClick={() => setCurrentPage("Admin")} className="tab">Admin</button> : <></>}
                </div>
                
                <button onClick={handleSignout} className="btn-signout">Sign Out</button>
            </div>

            <div className="portal-content">
                { currentPage=="User" ? <UserPortal user={ user.user }/>
                : currentPage=="Game" ? <GamePortal user={ user.user }/>
                : currentPage=="Admin" ? <AdminPortal user={ user.user }/>
                : <></> }
            </div>
        </>
    )

}
import { useState, useEffect, useRef, resolve } from "react";
import { auth, db } from "../firebase";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";

import BAR_CHART from "../plots/barChart.py?raw";
import SCATTER_PLOT from "../plots/scatterplot.py?raw";

let pyodideReady = null;

function GetPyodide() {

    // Gets pyodide
    if (!pyodideReady) {
        pyodideReady = (async () => {
            const pyodide = await globalThis.loadPyodide();
            await pyodide.loadPackage(['matplotlib']);

            return pyodide;
        })();
    }
    return pyodideReady;
}

export default function AdminPortal() {
    const [loading, setLoading] = useState(true);

    // Gets data from all the users
    const GetData = async () => {
        const q = query(collection(db, "users"), orderBy("highScore", "desc"));
        
        return new Promise((resolve) => {

            // Gets all user data
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const data = snapshot.docs.map((doc) => ({
                    id: doc.id, ...doc.data()
                }));
                
                unsubscribe();
                resolve(data);
            });
        });
    }

    useEffect( () => {
        const runPythonCode = async () => {
            try {
                const pyodide = await GetPyodide();
                const data = await GetData();
                
                //  Creates bar chart
                const usersData = data.map((player, index) => {
                    return {
                        name: player.displayName,
                        score: player.highScore
                    }
                })

                window.__pyodideData = JSON.stringify(usersData);
                await pyodide.runPythonAsync(BAR_CHART);

                // Creates scatter plot
                const scoresData = data.map((player, index) => {
                    return {
                        gamesPlayed: player.gamesPlayed,
                        highscore: player.highScore
                    }
                })

                window.__pyodideData = JSON.stringify(scoresData);
                await pyodide.runPythonAsync(SCATTER_PLOT);
        
                setLoading(false);
            } catch (err) {
                console.error('Error: ', err);
            }
        };

        runPythonCode();
    }, [])

    return (
        <div>
            {
                loading ? (
                    <div className="subtitle">
                        <p>Loading graphs...</p>
                    </div>
                ) : (
                    <></>
                )
            }

            <div class="portal-container">
                <div id="pyodide-barchart" className="graph"></div>
                <div id="pyodide-scatterplot" className="graph"></div>
            </div>
        </div>
    )
}

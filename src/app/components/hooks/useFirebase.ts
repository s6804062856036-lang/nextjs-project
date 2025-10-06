import { useState, useEffect } from 'react';
import { ref, onValue, off, limitToLast, query, orderByChild, onChildAdded, DataSnapshot } from 'firebase/database';
import { database } from "../../../../firebase/clientApp";

export interface SensorData {
    temp: number;
    isDetect: boolean;
    timestamp: string;
    id?: string;
}

export interface LogEntry {
    message: string;
    timestamp?: string;
    id?: string;
}

export const useFirebaseData = () => {
    const [data, setData] = useState<SensorData[]>([]);
    const [limitTemperature, setLimitTemperature] = useState<number>(0);
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdate, setLastUpdate] = useState<number>(Date.now());
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const dataRef = query(
            ref(database, 'data'),
            orderByChild('timestamp'),
            limitToLast(30)
        );
        const limitRef = ref(database, 'settings/limitTemperature');
        const logsRef = query(ref(database, 'logs'), orderByChild('timestamp'));

        // --- Data Listener ---
        const unsubscribeData = onValue(
            dataRef,
            (snapshot) => {
                try {
                    const val = snapshot.val();
                    setLastUpdate(Date.now());

                    if (val) {
                        const dataArray: SensorData[] = Object.keys(val)
                            .map((key) => ({
                                ...val[key],
                                id: key,
                                timestamp: val[key].timestamp || new Date().toISOString(),
                            }))
                            .sort(
                                (a, b) =>
                                    new Date(a.timestamp).getTime() -
                                    new Date(b.timestamp).getTime()
                            );

                        setData(dataArray);
                        setIsConnected(true);
                        setLoading(false);
                        setError(null);
                    } else {
                        setData([]);
                        setIsConnected(true);
                        setLoading(false);
                        setError(null);
                    }
                } catch (err) {
                    console.error('Firebase error:', err);
                    setError('เกิดข้อผิดพลาดในการโหลดข้อมูล Firebase');
                    setLoading(false);
                    setIsConnected(false);
                    setData([]);
                }
            },
            (error) => {
                console.error('Firebase connection error:', error);
                setError('ไม่สามารถเชื่อมต่อ Firebase ได้');
                setLoading(false);
                setIsConnected(false);
                setData([]);
            }
        );

        // --- Limit Temperature Listener ---
        const unsubscribeLimit = onValue(limitRef, (snapshot) => {
            try {
                const val = snapshot.val();
                if (val !== null) {
                    setLimitTemperature(val);
                }
            } catch (err) {
                console.error('Firebase limit temperature error:', err);
            }
        });

        // --- Logs Listener ---
        setLogs([]); 
        const handleChildAdded = (snapshot: DataSnapshot) => {
            setLogs((prev) => [
                {
                    message: snapshot.val().message,
                    id: snapshot.key ?? undefined,
                    timestamp: snapshot.val().timestamp,
                },
                ...prev,
            ]);
        };
        onChildAdded(logsRef, handleChildAdded);

        // --- Cleanup ---
        return () => {
            unsubscribeData();
            unsubscribeLimit();
            off(logsRef, 'child_added', handleChildAdded);
            setLogs([]);
        };
    }, []);

    return { data, limitTemperature, logs, loading, error, lastUpdate, isConnected, database };
};

"use client"

import { useState, useEffect, useRef } from "react"
import { toast } from "sonner"

export function useMonitorStream(rideId: string, initialStage: 0 | 1 | 2 | 3) {
    const [currentStage, setCurrentStage] = useState(initialStage)
    const [isConnected, setIsConnected] = useState(false)
    const [serverLogs, setServerLogs] = useState<string[]>([])

    useEffect(() => {
        const fetchStage = async () => {
            try {
                const res = await fetch(`/api/rides/${rideId}`)
                if (res.ok) {
                    const data = await res.json()
                    if (data.stage !== undefined && data.stage !== currentStage) {
                        setCurrentStage(data.stage)
                        setServerLogs(prev => [`[${new Date().toLocaleTimeString()}] System: Stage updated to ${data.stage}`, ...prev].slice(0, 50))
                    }
                    setIsConnected(true)
                } else {
                    setIsConnected(false)
                }
            } catch (err) {
                console.error("Failed to fetch ride stage", err)
                setIsConnected(false)
            }
        }

        fetchStage()
        const interval = setInterval(fetchStage, 5000)
        return () => clearInterval(interval)
    }, [rideId, currentStage])

    return {
        currentStage,
        isConnected,
        serverLogs,
        showAudio: currentStage >= 1,
        showVideo: currentStage >= 2,
        showEmergency: currentStage >= 3
    }
}


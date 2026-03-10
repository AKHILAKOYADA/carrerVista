import React, { useRef, useState, useEffect } from 'react';
import './VoiceRecorder.css';

const VoiceRecorder = ({ onRecordingComplete, maxDuration = 120 }) => {
    const mediaRecorderRef = useRef(null);
    const audioContextRef = useRef(null);
    const streamRef = useRef(null);
    const chunksRef = useRef([]);

    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [hasRecording, setHasRecording] = useState(false);
    const [audioPlayback, setAudioPlayback] = useState(null);
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
            }
        };
    }, []);

    const startRecording = async () => {
        try {
            chunksRef.current = [];
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            audioContextRef.current = new (window.AudioContext ||
                window.webkitAudioContext)();

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(blob);
                setAudioPlayback(url);
                setHasRecording(true);

                // Convert blob to base64
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64Audio = reader.result;
                    onRecordingComplete({
                        audio: base64Audio,
                        duration: recordingTime,
                        blob: blob,
                    });
                };
                reader.readAsDataURL(blob);

                // Stop stream
                stream.getTracks().forEach((track) => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            // Timer
            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => {
                    if (prev >= maxDuration) {
                        stopRecording();
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000);
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Please allow microphone access to record');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    };

    const resetRecording = () => {
        setHasRecording(false);
        setRecordingTime(0);
        setAudioPlayback(null);
        chunksRef.current = [];
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="voice-recorder">
            <div className="recorder-display">
                <div className="recorder-timer">{formatTime(recordingTime)}</div>
                <div className="recorder-status">
                    {isRecording ? (
                        <span className="status-recording">🔴 Recording...</span>
                    ) : hasRecording ? (
                        <span className="status-ready">✅ Recording Ready</span>
                    ) : (
                        <span className="status-idle">⭕ Ready to Record</span>
                    )}
                </div>
            </div>

            <div className="recorder-controls">
                {!isRecording && !hasRecording && (
                    <button onClick={startRecording} className="btn btn-record">
                        🎤 Start Recording
                    </button>
                )}

                {isRecording && (
                    <button onClick={stopRecording} className="btn btn-stop">
                        ⏹️ Stop Recording
                    </button>
                )}

                {hasRecording && (
                    <>
                        <button onClick={resetRecording} className="btn btn-reset">
                            🔄 Record Again
                        </button>
                        <button disabled className="btn btn-ready">
                            ✓ Recording Saved
                        </button>
                    </>
                )}
            </div>

            {audioPlayback && (
                <div className="audio-playback">
                    <label>Playback:</label>
                    <audio controls src={audioPlayback} style={{ width: '100%' }} />
                </div>
            )}

            <div className="recorder-info">
                <small>
                    Max duration: {maxDuration}s | Current: {formatTime(recordingTime)}
                </small>
            </div>
        </div>
    );
};

export default VoiceRecorder;

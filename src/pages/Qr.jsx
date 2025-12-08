import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Qr() {
    const [scannedData, setScannedData] = useState('');
    const navigate = useNavigate();

    const handleScan = (data) => {
        setScannedData(data);
        // Handle scanned QR code data
        console.log('QR Code scanned:', data);
    };

    const handleError = (err) => {
        console.error('QR Code scan error:', err);
    };

    return (
        <div className="qr-container">
            <div className="qr-header">
                <h1>Scan QR Code</h1>
                <p>Point your camera at a QR code</p>
            </div>

            <div className="qr-content">
                <div className="qr-scanner">
                    <div className="scanner-placeholder">
                        {/* QR Scanner component goes here */}
                        <svg className="scanner-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M3 7V3h4M3 17v4h4M21 7V3h-4M21 17v4h-4" strokeWidth="2"/>
                        </svg>
                        <p>Camera access required</p>
                    </div>
                </div>

                {scannedData && (
                    <div className="scanned-result">
                        <h3>Scanned Data:</h3>
                        <p>{scannedData}</p>
                    </div>
                )}
            </div>

            <div className="qr-actions">
                <button className="btn btn-primary" onClick={() => navigate(-1)}>
                    Back
                </button>
            </div>
        </div>
    );
}
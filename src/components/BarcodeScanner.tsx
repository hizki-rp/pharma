import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Camera, X, Zap, ZapOff } from 'lucide-react';
import { cn } from '@/utils/cn';

interface BarcodeScannerProps {
  onScanSuccess: (barcode: string) => void;
  onClose: () => void;
}

export function BarcodeScanner({ onScanSuccess, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const controlsRef = useRef<any>(null);
  
  // Scan lock system
  const isProcessingRef = useRef(false);
  const lastScannedRef = useRef('');
  const lastScanTimeRef = useRef(0);
  
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [hasFlash, setHasFlash] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanSuccess, setScanSuccess] = useState(false);

  useEffect(() => {
    // Check HTTPS
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      setError('Camera requires HTTPS connection');
      return;
    }

    const codeReader = new BrowserMultiFormatReader();
    codeReaderRef.current = codeReader;
    startScanner(codeReader);

    return () => {
      cleanup();
    };
  }, []);

  const cleanup = () => {
    isProcessingRef.current = false;
    
    // Stop controls
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch (err) {
        console.error('Error stopping controls:', err);
      }
    }
    
    // Stop stream
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
      });
      setStream(null);
    }
    
    // Clear video
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    setIsScanning(false);
  };

  const startScanner = async (codeReader: BrowserMultiFormatReader) => {
    try {
      setError('');
      setIsScanning(true);

      const devices = await BrowserMultiFormatReader.listVideoInputDevices();
      
      if (!devices || devices.length === 0) {
        setError('No camera found on this device');
        setIsScanning(false);
        return;
      }

      // Prefer back camera on mobile
      const backCamera = devices.find(device =>
        device.label.toLowerCase().includes('back') ||
        device.label.toLowerCase().includes('rear') ||
        device.label.toLowerCase().includes('environment')
      );
      
      const selectedDeviceId = backCamera?.deviceId || devices[0].deviceId;

      // Get media stream for flash support
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedDeviceId,
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });

      setStream(mediaStream);

      // Check if flash is available
      const track = mediaStream.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;
      if (capabilities.torch) {
        setHasFlash(true);
      }

      // Start decoding with controls
      const controls = await codeReader.decodeFromVideoDevice(
        selectedDeviceId,
        videoRef.current!,
        (result, err) => {
          if (result) {
            handleScanResult(result.getText());
          }
          if (err && err.name !== 'NotFoundException') {
            console.error(err);
          }
        }
      );
      
      controlsRef.current = controls;
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to access camera. Please allow camera permissions.');
      setIsScanning(false);
    }
  };

  const handleScanResult = (barcode: string) => {
    const now = Date.now();
    
    // Prevent duplicate scans
    if (
      isProcessingRef.current ||
      (lastScannedRef.current === barcode && now - lastScanTimeRef.current < 3000)
    ) {
      return;
    }
    
    // Lock scanning
    isProcessingRef.current = true;
    lastScannedRef.current = barcode;
    lastScanTimeRef.current = now;
    
    // Show success state
    setScanSuccess(true);
    
    // Vibrate on success
    if (navigator.vibrate) {
      navigator.vibrate(200);
    }
    
    // Stop scanner immediately
    cleanup();
    
    // Call success callback
    onScanSuccess(barcode);
    
    // Release lock after delay
    setTimeout(() => {
      isProcessingRef.current = false;
    }, 1500);
  };

  const toggleFlash = async () => {
    if (!stream) return;

    const track = stream.getVideoTracks()[0];
    try {
      await track.applyConstraints({
        advanced: [{ torch: !flashOn } as any]
      });
      setFlashOn(!flashOn);
    } catch (err) {
      console.error('Flash not supported', err);
    }
  };

  const handleClose = () => {
    cleanup();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-white text-lg font-semibold">
            {scanSuccess ? 'Scan Successful!' : 'Scan Barcode'}
          </h2>
          <div className="flex items-center gap-2">
            {hasFlash && !scanSuccess && (
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFlash}
                className="text-white hover:bg-white/20"
              >
                {flashOn ? <Zap className="h-5 w-5" /> : <ZapOff className="h-5 w-5" />}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Video */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        playsInline
        muted
      />

      {/* Scan Area Overlay */}
      {!scanSuccess && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* Scan frame */}
            <div className="w-64 h-64 sm:w-80 sm:h-80 border-4 border-white rounded-2xl relative">
              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-2xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-2xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-2xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-2xl" />
              
              {/* Scanning line animation */}
              {isScanning && (
                <div className="absolute inset-0 overflow-hidden rounded-2xl">
                  <div className="absolute w-full h-1 bg-primary shadow-lg shadow-primary animate-scan" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Overlay */}
      {scanSuccess && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-lg font-semibold">Barcode Scanned!</p>
            <p className="text-sm text-muted-foreground mt-2">Processing...</p>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/80 to-transparent p-6">
        <div className="text-center space-y-2">
          {error ? (
            <div className="bg-red-500/20 border border-red-500 rounded-lg p-3">
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          ) : !scanSuccess ? (
            <>
              <Camera className="h-8 w-8 text-white mx-auto mb-2" />
              <p className="text-white text-lg font-medium">
                Position barcode within the frame
              </p>
              <p className="text-white/70 text-sm">
                Scanning will happen automatically
              </p>
            </>
          ) : null}
        </div>
      </div>

      {/* Add scanning animation CSS */}
      <style>{`
        @keyframes scan {
          0% {
            top: 0;
          }
          50% {
            top: 100%;
          }
          100% {
            top: 0;
          }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

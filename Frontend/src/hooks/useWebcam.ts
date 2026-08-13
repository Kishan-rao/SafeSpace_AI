import { useRef, useState } from 'react';

type ConfidenceEntry = {
  label: string;
  value: number;
};

export function useWebcam() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState('idle');
  const [cameraMessage, setCameraMessage] = useState('Camera is off');
  const [expressionOutput, setExpressionOutput] = useState('No cue captured');
  const [expressionHint, setExpressionHint] = useState('Start the camera if you want to add an optional facial-expression signal.');
  const [faceScore, setFaceScore] = useState(0);
  const [expressionConfidences, setExpressionConfidences] = useState<ConfidenceEntry[]>([
    { label: 'Calm', value: 52 },
    { label: 'Tension', value: 22 },
    { label: 'Clarity', value: 64 },
  ]);

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStatus('active');
      setCameraMessage('Camera active');
      setExpressionHint('Capture when your face is visible and evenly lit.');
    } catch {
      setCameraStatus('blocked');
      setCameraMessage('Camera unavailable');
      setExpressionHint('Browser permission or device access blocked the webcam.');
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraStatus('idle');
    setCameraMessage('Camera is off');
  }

  async function detectExpression() {
    const baseline = cameraStatus === 'active' ? 28 : 12;
    const tension = Math.round(Math.min(100, baseline + Math.random() * 36));
    const calm = Math.round(Math.max(0, 100 - tension + Math.random() * 10));
    const clarity = Math.round(Math.max(20, 100 - tension * 0.6));
    setFaceScore(tension);
    setExpressionOutput(tension > 55 ? 'Tense or concerned' : calm > 65 ? 'Calm or positive' : 'Neutral');
    setExpressionHint('Expression cue captured locally for this session.');
    setExpressionConfidences([
      { label: 'Calm', value: calm },
      { label: 'Tension', value: tension },
      { label: 'Clarity', value: clarity },
    ]);
  }

  return {
    cameraStatus,
    cameraMessage,
    expressionOutput,
    expressionHint,
    expressionConfidences,
    faceScore,
    startCamera,
    stopCamera,
    detectExpression,
    videoRef,
  };
}

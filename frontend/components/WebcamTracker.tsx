"use client";
import { useEffect, useRef, useState } from "react";

export default function WebcamTracker({ setGaze, setBlinkRate }: any) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [debug, setDebug] = useState("Loading...");
  const detectorRef = useRef<any>(null);
  const lastSeenRef = useRef<number>(Date.now());
  const historyRef = useRef<any[]>([]);
  const blinkHistoryRef = useRef<number[]>([]);
  const lastBlinkRef = useRef<number>(0);

  useEffect(() => {
    let animationId: number;

    async function setupTracking() {
      try {
        setDebug("Requesting camera...");
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480 } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await new Promise(resolve => {
            videoRef.current!.onloadedmetadata = () => {
              videoRef.current!.play();
              setTimeout(resolve, 500);
            };
          });
        }
        setHasPermission(true);
        setDebug("Loading AI model...");

        const faceLandmarksDetection = await import("@tensorflow-models/face-landmarks-detection");
        await import("@tensorflow/tfjs-core");
        await import("@tensorflow/tfjs-backend-webgl");
        
        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        detectorRef.current = await faceLandmarksDetection.createDetector(model, {
          runtime: "mediapipe",
          solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh",
        });
        
        setDebug("Tracking started...");
        detectFace();
      } catch (err: any) {
        setDebug(`Error: ${err.message}`);
      }
    }

    async function detectFace() {
      if (videoRef.current && detectorRef.current && videoRef.current.readyState === 4) {
        try {
          const faces = await detectorRef.current.estimateFaces(videoRef.current);
          
          if (faces.length > 0) {
            lastSeenRef.current = Date.now();
            const face = faces[0];
            const leftEye = face.keypoints[33];
            const rightEye = face.keypoints[263];
            const nose = face.keypoints[1];
            const leftEyeTop = face.keypoints[159];
            const leftEyeBottom = face.keypoints[145];
            
            const eyeOpenness = Math.abs(leftEyeTop.y - leftEyeBottom.y);
            if (eyeOpenness < 3 && Date.now() - lastBlinkRef.current > 200) {
              blinkHistoryRef.current.push(Date.now());
              lastBlinkRef.current = Date.now();
            }
            
            blinkHistoryRef.current = blinkHistoryRef.current.filter(t => Date.now() - t < 60000);
            const blinksPerMinute = blinkHistoryRef.current.length;
            setBlinkRate(blinksPerMinute);
            
            const headTilt = Math.abs(leftEye.y - rightEye.y);
            const centerX = videoRef.current.videoWidth / 2;
            const centerY = videoRef.current.videoHeight / 2;
            const noseOffsetX = Math.abs(nose.x - centerX);
            const noseOffsetY = Math.abs(nose.y - centerY);
            
            historyRef.current.push({
              timestamp: Date.now(),
              headTilt,
              noseOffsetX,
              noseOffsetY,
            });
            
            if (historyRef.current.length > 100) {
              historyRef.current.shift();
            }
            
            const recent = historyRef.current.slice(-30);
            const avgTilt = recent.reduce((sum, d) => sum + d.headTilt, 0) / recent.length;
            const avgOffsetX = recent.reduce((sum, d) => sum + d.noseOffsetX, 0) / recent.length;
            const avgOffsetY = recent.reduce((sum, d) => sum + d.noseOffsetY, 0) / recent.length;
            
            let engagement = 1.0;
            
            if (avgTilt > 15) engagement -= 0.3;
            if (avgOffsetX > 80) engagement -= 0.3;
            if (avgOffsetY > 60) engagement -= 0.2;
            
            setDebug(`✓ Face - Tilt:${avgTilt.toFixed(0)} Blinks:${blinksPerMinute}/min E:${engagement.toFixed(2)}`);
            setGaze(Math.max(0.2, engagement));
            
            if (canvasRef.current && videoRef.current) {
              const ctx = canvasRef.current.getContext('2d');
              if (ctx) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                
                ctx.strokeStyle = '#00ff00';
                ctx.lineWidth = 1;
                [leftEye, rightEye, nose].forEach((point: any) => {
                  ctx.beginPath();
                  ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
                  ctx.stroke();
                });
              }
            }
          } else {
            const timeAway = Date.now() - lastSeenRef.current;
            setDebug(`No face - Video: ${videoRef.current.videoWidth}x${videoRef.current.videoHeight}`);
            setGaze(timeAway > 2000 ? 0 : 0.3);
          }
        } catch (err: any) {
          setDebug(`Detection error: ${err.message}`);
        }
      } else {
        setDebug(`Waiting... Video ready: ${videoRef.current?.readyState}`);
      }
      animationId = requestAnimationFrame(detectFace);
    }

    setupTracking();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [setGaze, setBlinkRate]);

  return (
    <div>
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-64 h-48 rounded border"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-64 h-48 rounded pointer-events-none"
        />
      </div>
      <div className="text-xs text-gray-600 mt-1">{debug}</div>
    </div>
  );
}

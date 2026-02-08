import cv2
import threading
import queue
import time
from typing import Optional, Generator
import numpy as np


class StreamManager:
    """Manages video streams from RTSP or file sources"""
    
    def __init__(self):
        self.cap: Optional[cv2.VideoCapture] = None
        self.source: Optional[str] = None
        self.is_running = False
        self.frame_queue = queue.Queue(maxsize=10)
        self._thread: Optional[threading.Thread] = None
        self._lock = threading.Lock()
        self.fps = 30
        self.frame_width = 0
        self.frame_height = 0
    
    def start_stream(self, source: str) -> bool:
        """
        Start a video stream from RTSP URL or file path
        
        Args:
            source: RTSP URL (rtsp://...) or file path
        
        Returns:
            True if stream started successfully
        """
        self.stop_stream()  # Stop any existing stream
        
        with self._lock:
            try:
                self.cap = cv2.VideoCapture(source)
                
                if not self.cap.isOpened():
                    print(f"❌ Cannot open source: {source}")
                    return False
                
                # Get stream properties
                self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 30
                self.frame_width = int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH))
                self.frame_height = int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
                
                self.source = source
                self.is_running = True
                
                # Start reading thread
                self._thread = threading.Thread(target=self._read_frames, daemon=True)
                self._thread.start()
                
                print(f"✅ Stream started: {source}")
                print(f"   Resolution: {self.frame_width}x{self.frame_height} @ {self.fps}fps")
                return True
                
            except Exception as e:
                print(f"❌ Error starting stream: {e}")
                return False
    
    def _read_frames(self):
        """Background thread to read frames from source"""
        while self.is_running and self.cap is not None:
            ret, frame = self.cap.read()
            
            if not ret:
                # Check if it's a video file that ended
                if self.source and not self.source.startswith("rtsp"):
                    # Loop video file
                    self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                    continue
                else:
                    # RTSP disconnected, try to reconnect
                    print("⚠️ Stream disconnected, attempting reconnect...")
                    time.sleep(2)
                    self.cap = cv2.VideoCapture(self.source)
                    continue
            
            # Put frame in queue (drop old frames if queue is full)
            try:
                if self.frame_queue.full():
                    try:
                        self.frame_queue.get_nowait()
                    except queue.Empty:
                        pass
                self.frame_queue.put(frame, timeout=0.1)
            except queue.Full:
                pass
            
            # Control frame rate
            time.sleep(1.0 / max(self.fps, 1))
    
    def get_frame(self) -> Optional[np.ndarray]:
        """Get the latest frame from the stream"""
        try:
            return self.frame_queue.get(timeout=1.0)
        except queue.Empty:
            return None
    
    def get_frames(self) -> Generator[np.ndarray, None, None]:
        """Generator that yields frames from the stream"""
        while self.is_running:
            frame = self.get_frame()
            if frame is not None:
                yield frame
    
    def stop_stream(self):
        """Stop the current stream"""
        with self._lock:
            self.is_running = False
            
            if self._thread is not None:
                self._thread.join(timeout=2.0)
                self._thread = None
            
            if self.cap is not None:
                self.cap.release()
                self.cap = None
            
            # Clear the queue
            while not self.frame_queue.empty():
                try:
                    self.frame_queue.get_nowait()
                except queue.Empty:
                    break
            
            self.source = None
            print("🛑 Stream stopped")
    
    def get_info(self) -> dict:
        """Get current stream information"""
        return {
            "is_running": self.is_running,
            "source": self.source,
            "fps": self.fps,
            "width": self.frame_width,
            "height": self.frame_height,
            "queue_size": self.frame_queue.qsize()
        }


# Singleton instance
stream_manager = StreamManager()

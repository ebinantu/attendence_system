# attendance/face_utils.py
"""
Face utility functions for improved face crop extraction.

This module provides utilities to extract high-quality face crops from 
InsightFace detections, ensuring stable bounding boxes suitable for 
liveness detection and recognition.
"""

import cv2
import numpy as np


def get_clean_face_crop(frame, face, expansion_ratio=0.15, min_size=120):
    """
    Extract a high-quality face crop from InsightFace detection.
    
    Uses InsightFace's bounding box and landmarks to create a stable,
    expanded face crop that includes forehead, chin, and cheeks.
    
    Args:
        frame (np.ndarray): Input image/frame (BGR format)
        face: InsightFace face detection object with bbox and kps attributes
        expansion_ratio (float): Percentage to expand bbox on all sides (default 0.15 = 15%)
        min_size (int): Minimum required width/height in pixels (default 120)
    
    Returns:
        np.ndarray: Cropped face image, or None if face quality is insufficient
    
    Quality checks performed:
        - Face width and height must be >= min_size
        - Bounding box is expanded to include more facial context
        - Coordinates are clamped to stay within image boundaries
    """
    
    # Extract bounding box coordinates from InsightFace detection
    # bbox format: [x1, y1, x2, y2]
    bbox = face.bbox.astype(int)
    x1, y1, x2, y2 = bbox[0], bbox[1], bbox[2], bbox[3]
    
    # Calculate face dimensions
    face_width = x2 - x1
    face_height = y2 - y1
    
    # Quality check: Reject faces that are too small
    if face_width < min_size or face_height < min_size:
        return None
    
    # Expand bounding box by expansion_ratio on all sides
    # This ensures we capture forehead, chin, and cheeks for better liveness detection
    expand_w = int(face_width * expansion_ratio)
    expand_h = int(face_height * expansion_ratio)
    
    x1_expanded = x1 - expand_w
    y1_expanded = y1 - expand_h
    x2_expanded = x2 + expand_w
    y2_expanded = y2 + expand_h
    
    # Clamp coordinates to image boundaries
    img_height, img_width = frame.shape[:2]
    x1_final = max(0, x1_expanded)
    y1_final = max(0, y1_expanded)
    x2_final = min(img_width, x2_expanded)
    y2_final = min(img_height, y2_expanded)
    
    # Extract the face crop
    face_crop = frame[y1_final:y2_final, x1_final:x2_final]
    
    # Additional quality check: ensure crop has valid dimensions
    if face_crop.shape[0] < min_size or face_crop.shape[1] < min_size:
        return None
    
    return face_crop


def validate_face_rotation(face, max_yaw=30, max_pitch=30):
    """
    Validate face pose/rotation using landmarks (optional advanced check).
    
    Args:
        face: InsightFace face detection object with kps (keypoints/landmarks)
        max_yaw (float): Maximum allowed yaw angle in degrees
        max_pitch (float): Maximum allowed pitch angle in degrees
    
    Returns:
        bool: True if face pose is acceptable, False if too rotated
    
    Note: This is an optional advanced check. For basic implementation,
    InsightFace already filters heavily rotated faces during detection.
    """
    
    # This is a placeholder for advanced rotation checking
    # InsightFace's buffalo_l model already handles rotation reasonably well
    # Additional rotation checks can be implemented using the 5-point landmarks (kps)
    # if needed for stricter quality control
    
    # For now, we'll trust InsightFace's detection quality
    # The kps (keypoints) are available at face.kps if needed
    
    return True

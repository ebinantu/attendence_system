# attendance/motion_liveness.py

import numpy as np
from collections import deque

# keep last few nose positions
nose_history = deque(maxlen=6)

def reset_motion_history():
    """Call when starting a new session."""
    global nose_history
    nose_history.clear()

def update_motion(face, movement_threshold=4):
    """
    Update nose position history and check if natural movement exists.

    Args:
        face: InsightFace face object (from app.get)
        movement_threshold: minimum pixel movement to consider real

    Returns:
        bool: True if motion detected
    """

    global nose_history

    # InsightFace keypoints: [left_eye, right_eye, nose, mouth_left, mouth_right]
    nose = np.array(face.kps[2])

    nose_history.append(nose)

    if len(nose_history) < 3:
        return False

    # compute movement across history
    movements = [
        np.linalg.norm(nose_history[i] - nose_history[i-1])
        for i in range(1, len(nose_history))
    ]

    avg_movement = np.mean(movements)

    if avg_movement > movement_threshold:
        return True

    return False
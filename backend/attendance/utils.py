# attendance/utils.py
import json
import cv2
from insightface.app import FaceAnalysis
import numpy as np

from backend.attendance.models import Student

# Load the face analysis model once
app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
app.prepare(ctx_id=0, det_size=(640, 640))

def extract_embedding_from_path(image_path):
    """Returns 512-D embedding from an image."""
    img = cv2.imread(image_path)
    faces = app.get(img)
    if not faces:
        return None
    return faces[0].embedding.tolist()

def compare_embeddings(embedding, threshold=0.6):
    students = Student.objects.all()
    if not students:
        return None, None

    min_dist = 999
    best_match = None

    for s in students:
        emb = np.array(json.loads(s.embedding))
        dist = np.linalg.norm(emb - np.array(embedding))

        if dist < min_dist and dist < threshold:
            min_dist = dist
            best_match = s

    return best_match, min_dist


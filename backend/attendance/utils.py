# attendance/utils.py
import cv2
from insightface.app import FaceAnalysis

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

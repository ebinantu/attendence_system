# attendance/antispoofing.py

"""
Enhanced Anti-Spoofing using Silent-Face-Anti-Spoofing (MiniFASNet)

Features:
1. Screen / printed photo detection
2. Brightness normalization
3. Laplacian texture detection
4. Edge density analysis
5. Multi-model prediction
6. Fast cached models
"""

import os
import sys
import cv2
import torch
import numpy as np
import torch.nn.functional as F
from pathlib import Path

# Path to Silent-Face-Anti-Spoofing
SILENT_FAS_PATH = Path(__file__).parent.parent / "resources" / "Silent-Face-Anti-Spoofing"
sys.path.insert(0, str(SILENT_FAS_PATH))

from src.model_lib.MiniFASNet import MiniFASNetV1, MiniFASNetV2, MiniFASNetV1SE, MiniFASNetV2SE
from src.data_io import transform as trans
from src.utility import get_kernel, parse_model_name


# ---------------- Model Mapping ----------------
MODEL_MAPPING = {
    "MiniFASNetV1": MiniFASNetV1,
    "MiniFASNetV2": MiniFASNetV2,
    "MiniFASNetV1SE": MiniFASNetV1SE,
    "MiniFASNetV2SE": MiniFASNetV2SE,
}

# Cache
_model_cache = {}
_device = None


# ---------------- Device ----------------
def get_device():
    global _device
    if _device is None:
        _device = torch.device("cpu")
    return _device


# ---------------- Screen / Photo Detection ----------------
def detect_screen_spoof(face_crop):
    """
    Detect screen or printed photo attacks
    using brightness, texture and edge density.
    """

    gray = cv2.cvtColor(face_crop, cv2.COLOR_BGR2GRAY)

    # ---------- Brightness Check ----------
    brightness = np.mean(gray)

    if brightness < 40:
        # too dark → suspicious
        return True

    # ---------- Normalize lighting ----------
    gray = cv2.equalizeHist(gray)

    # ---------- Texture check ----------
    laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()

    if laplacian_var < 35:
        return True

    # ---------- Edge density ----------
    edges = cv2.Canny(gray, 50, 150)
    edge_density = np.sum(edges) / edges.size

    if edge_density < 0.02:
        return True

    return False


# ---------------- Load Model ----------------
def load_antispoofing_model(model_path):

    if model_path in _model_cache:
        return _model_cache[model_path]

    model_name = os.path.basename(model_path)

    h_input, w_input, model_type, _ = parse_model_name(model_name)
    kernel_size = get_kernel(h_input, w_input)

    device = get_device()

    model = MODEL_MAPPING[model_type](conv6_kernel=kernel_size).to(device)

    state_dict = torch.load(model_path, map_location=device)

    keys = iter(state_dict)
    first_layer_name = next(keys)

    # remove DataParallel prefix if needed
    if "module." in first_layer_name:

        from collections import OrderedDict

        new_state_dict = OrderedDict()

        for key, value in state_dict.items():
            name = key[7:]
            new_state_dict[name] = value

        model.load_state_dict(new_state_dict)

    else:
        model.load_state_dict(state_dict)

    model.eval()

    _model_cache[model_path] = model

    return model


# ---------------- Preprocess ----------------
def preprocess_face_for_liveness(face_crop, target_size=(80, 80)):

    img = cv2.resize(face_crop, target_size)

    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    transform = trans.Compose([
        trans.ToTensor()
    ])

    img_tensor = transform(img)

    img_tensor = img_tensor.unsqueeze(0)

    return img_tensor


# ---------------- Model Prediction ----------------
def predict_single_model(face_crop, model_path):

    model_name = os.path.basename(model_path)

    h_input, w_input, _, _ = parse_model_name(model_name)

    img_tensor = preprocess_face_for_liveness(face_crop, target_size=(w_input, h_input))

    model = load_antispoofing_model(model_path)

    device = get_device()

    img_tensor = img_tensor.to(device)

    with torch.no_grad():

        result = model.forward(img_tensor)

        result = F.softmax(result, dim=1).cpu().numpy()

    return result


# ---------------- Multi Model Liveness ----------------
def is_real_face(face_crop, threshold=0.75):

    """
    Multi-model anti-spoofing detection
    """

    # ---------- quick screen detection ----------
    if detect_screen_spoof(face_crop):
        return False, 0.0

    model_dir = SILENT_FAS_PATH / "resources" / "anti_spoof_models"

    if not model_dir.exists():
        raise FileNotFoundError(f"Models not found at {model_dir}")

    prediction_sum = np.zeros((1, 3))

    model_count = 0

    for model_file in model_dir.iterdir():

        if model_file.suffix != ".pth":
            continue

        try:

            result = predict_single_model(face_crop, str(model_file))

            prediction_sum += result

            model_count += 1

        except Exception as e:

            print("Model error:", model_file.name, e)

    if model_count == 0:
        raise RuntimeError("No anti-spoof models loaded")

    prediction_avg = prediction_sum / model_count

    label = np.argmax(prediction_avg)

    confidence = prediction_avg[0][label]

    # label 1 = real face
    is_real = (label == 1) and (confidence >= threshold)

    return is_real, float(confidence)


# ---------------- Fast Mode ----------------
def is_real_face_single_model(face_crop, threshold=0.8):

    """
    Faster liveness check using only MiniFASNetV2
    """

    if detect_screen_spoof(face_crop):
        return False, 0.0

    model_dir = SILENT_FAS_PATH / "resources" / "anti_spoof_models"

    model_path = model_dir / "2.7_80x80_MiniFASNetV2.pth"

    if not model_path.exists():
        raise FileNotFoundError(f"Model not found: {model_path}")

    result = predict_single_model(face_crop, str(model_path))

    label = np.argmax(result)

    confidence = result[0][label]

    is_real = (label == 1) and (confidence >= threshold)

    return is_real, float(confidence)
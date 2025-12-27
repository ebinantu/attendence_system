# attendance/antispoofing.py
"""
Anti-spoofing module using Silent-Face-Anti-Spoofing (MiniFASNet).

This module integrates the MiniFASNet models to perform liveness detection
and prevent photo/video replay attacks in the attendance system.

Reference: https://github.com/minivision-ai/Silent-Face-Anti-Spoofing
"""

import os
import sys
import cv2
import torch
import numpy as np
import torch.nn.functional as F
from pathlib import Path

# Add Silent-Face-Anti-Spoofing src to path
SILENT_FAS_PATH = Path(__file__).parent.parent / "resources" / "Silent-Face-Anti-Spoofing"
sys.path.insert(0, str(SILENT_FAS_PATH))

from src.model_lib.MiniFASNet import MiniFASNetV1, MiniFASNetV2, MiniFASNetV1SE, MiniFASNetV2SE
from src.data_io import transform as trans
from src.utility import get_kernel, parse_model_name

# Model mapping
MODEL_MAPPING = {
    'MiniFASNetV1': MiniFASNetV1,
    'MiniFASNetV2': MiniFASNetV2,
    'MiniFASNetV1SE': MiniFASNetV1SE,
    'MiniFASNetV2SE': MiniFASNetV2SE
}

# Global model cache to avoid reloading models on every call
_model_cache = {}
_device = None


def get_device():
    """Get the device for model inference (CPU or CUDA)."""
    global _device
    if _device is None:
        _device = torch.device("cpu")  # Use CPU by default for stability
    return _device


def load_antispoofing_model(model_path):
    """
    Load a MiniFASNet model from the given path.
    
    Args:
        model_path (str): Path to the .pth model file
    
    Returns:
        torch.nn.Module: Loaded PyTorch model ready for inference
    """
    # Check cache first
    if model_path in _model_cache:
        return _model_cache[model_path]
    
    # Parse model name to get architecture details
    model_name = os.path.basename(model_path)
    h_input, w_input, model_type, _ = parse_model_name(model_name)
    kernel_size = get_kernel(h_input, w_input)
    
    # Initialize model
    device = get_device()
    model = MODEL_MAPPING[model_type](conv6_kernel=kernel_size).to(device)
    
    # Load weights
    state_dict = torch.load(model_path, map_location=device)
    keys = iter(state_dict)
    first_layer_name = next(keys)
    
    # Handle models saved with DataParallel
    if first_layer_name.find('module.') >= 0:
        from collections import OrderedDict
        new_state_dict = OrderedDict()
        for key, value in state_dict.items():
            name_key = key[7:]  # Remove 'module.' prefix
            new_state_dict[name_key] = value
        model.load_state_dict(new_state_dict)
    else:
        model.load_state_dict(state_dict)
    
    model.eval()  # Set to evaluation mode
    
    # Cache the model
    _model_cache[model_path] = model
    
    return model


def preprocess_face_for_liveness(face_crop, target_size=(80, 80)):
    """
    Preprocess face crop for MiniFASNet input.
    
    Args:
        face_crop (np.ndarray): Face crop image in BGR format
        target_size (tuple): Target size for model input (height, width)
    
    Returns:
        torch.Tensor: Preprocessed tensor ready for model input
    """
    # Resize to target size (MiniFASNet expects 80x80)
    img = cv2.resize(face_crop, target_size)
    
    # Convert to RGB (MiniFASNet expects RGB)
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Apply transformation (convert to tensor and normalize)
    test_transform = trans.Compose([
        trans.ToTensor(),
    ])
    img_tensor = test_transform(img)
    img_tensor = img_tensor.unsqueeze(0)  # Add batch dimension
    
    return img_tensor


def predict_single_model(face_crop, model_path):
    """
    Run liveness prediction using a single model.
    
    Args:
        face_crop (np.ndarray): Face crop image
        model_path (str): Path to model file
    
    Returns:
        np.ndarray: Prediction scores [spoof_score, real_score]
    """
    # Get target size from model name
    model_name = os.path.basename(model_path)
    h_input, w_input, _, _ = parse_model_name(model_name)
    
    # Preprocess
    img_tensor = preprocess_face_for_liveness(face_crop, target_size=(w_input, h_input))
    
    # Load model
    model = load_antispoofing_model(model_path)
    
    # Predict
    device = get_device()
    img_tensor = img_tensor.to(device)
    
    with torch.no_grad():
        result = model.forward(img_tensor)
        result = F.softmax(result, dim=1).cpu().numpy()
    
    return result


def is_real_face(face_crop, threshold=0.5):
    """
    Determine if a face crop is real or spoofed using MiniFASNet.
    
    This function uses Silent-Face-Anti-Spoofing to prevent photo and video
    replay attacks. It aggregates predictions from multiple MiniFASNet models
    for improved accuracy.
    
    Args:
        face_crop (np.ndarray): Face crop image (BGR format from OpenCV)
        threshold (float): Confidence threshold for real face classification (default 0.5)
    
    Returns:
        bool: True if face is classified as real/live, False if spoofed
    
    Note:
        - Uses pretrained MiniFASNet models from Silent-Face-Anti-Spoofing project
        - Combines predictions from multiple models for robustness
        - Label 1 = Real face, Label 0 = Fake/spoofed face
    """
    # Get model directory
    model_dir = SILENT_FAS_PATH / "resources" / "anti_spoof_models"
    
    if not model_dir.exists():
        raise FileNotFoundError(
            f"Anti-spoofing models not found at {model_dir}. "
            "Please ensure Silent-Face-Anti-Spoofing is properly installed."
        )
    
    # Aggregate predictions from all available models
    prediction_sum = np.zeros((1, 3))  # [batch, num_classes]
    model_count = 0
    
    for model_file in model_dir.iterdir():
        if model_file.suffix == '.pth':
            model_path = str(model_file)
            try:
                result = predict_single_model(face_crop, model_path)
                prediction_sum += result
                model_count += 1
            except Exception as e:
                print(f"Warning: Failed to run model {model_file.name}: {e}")
                continue
    
    if model_count == 0:
        raise RuntimeError("No anti-spoofing models could be loaded successfully")
    
    # Average predictions and get final label
    prediction_avg = prediction_sum / model_count
    label = np.argmax(prediction_avg)
    confidence = prediction_avg[0][label]
    
    # Label 1 = Real face, Label 0 = Fake face
    is_real = (label == 1) and (confidence >= threshold)
    
    return is_real, float(confidence)


def is_real_face_single_model(face_crop, threshold=0.5):
    """
    Fast single-model liveness check (use for real-time applications).
    
    Uses only MiniFASNetV2 (the fastest model) for quicker inference.
    
    Args:
        face_crop (np.ndarray): Face crop image (BGR format)
        threshold (float): Confidence threshold (default 0.5)
    
    Returns:
        tuple: (is_real: bool, confidence: float)
    """
    model_dir = SILENT_FAS_PATH / "resources" / "anti_spoof_models"
    
    # Use the 2.7_80x80_MiniFASNetV2 model (fastest)
    model_path = model_dir / "2.7_80x80_MiniFASNetV2.pth"
    
    if not model_path.exists():
        raise FileNotFoundError(f"Model not found: {model_path}")
    
    result = predict_single_model(face_crop, str(model_path))
    label = np.argmax(result)
    confidence = result[0][label]
    
    is_real = (label == 1) and (confidence >= threshold)
    
    return is_real, float(confidence)

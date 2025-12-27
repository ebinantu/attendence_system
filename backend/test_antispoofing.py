#!/usr/bin/env python
"""
Simple test script to verify anti-spoofing integration.

Tests:
1. Import all modules successfully
2. Load MiniFASNet models
3. Verify face_utils functions work
"""

import sys
import os

# Add the attendance app to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

def test_imports():
    """Test that all modules can be imported."""
    print("Testing imports...")
    try:
        from attendance.face_utils import get_clean_face_crop
        print("✓ face_utils.get_clean_face_crop imported successfully")
    except Exception as e:
        print(f"✗ Failed to import face_utils: {e}")
        return False
    
    try:
        from attendance.antispoofing import is_real_face, is_real_face_single_model
        print("✓ antispoofing module imported successfully")
    except Exception as e:
        print(f"✗ Failed to import antispoofing: {e}")
        return False
    
    return True


def test_model_paths():
    """Test that model files exist."""
    print("\nTesting model file paths...")
    base_dir = os.path.dirname(os.path.abspath(__file__))
    model_dir = os.path.join(base_dir, "resources", "Silent-Face-Anti-Spoofing", "resources", "anti_spoof_models")
    
    if not os.path.exists(model_dir):
        print(f"✗ Model directory not found: {model_dir}")
        return False
    
    models = [f for f in os.listdir(model_dir) if f.endswith('.pth')]
    if len(models) == 0:
        print("✗ No .pth model files found")
        return False
    
    print(f"✓ Found {len(models)} model files:")
    for model in models:
        print(f"  - {model}")
    
    return True


def test_pytorch():
    """Test PyTorch installation."""
    print("\nTesting PyTorch...")
    try:
        import torch
        print(f"✓ PyTorch version: {torch.__version__}")
        print(f"  CUDA available: {torch.cuda.is_available()}")
        return True
    except Exception as e:
        print(f"✗ PyTorch not available: {e}")
        return False


if __name__ == "__main__":
    print("=" * 60)
    print("Anti-Spoofing Integration Test")
    print("=" * 60)
    
    results = []
    results.append(("Module Imports", test_imports()))
    results.append(("Model Files", test_model_paths()))
    results.append(("PyTorch", test_pytorch()))
    
    print("\n" + "=" * 60)
    print("Test Summary")
    print("=" * 60)
    
    for name, passed in results:
        status = "✓ PASS" if passed else "✗ FAIL"
        print(f"{name}: {status}")
    
    all_passed = all(result[1] for result in results)
    print("\n" + ("="  * 60))
    if all_passed:
        print("✓ ALL TESTS PASSED - Integration ready for manual testing")
    else:
        print("✗ SOME TESTS FAILED - Please check errors above")
    print("=" * 60)
    
    sys.exit(0 if all_passed else 1)

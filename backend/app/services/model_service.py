
from pathlib import Path
import joblib

# Project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Trained Random Forest model path
MODEL_PATH = (
    PROJECT_ROOT
    / "ml"
    / "saved_models"
    / "random_forest_model.joblib"
)

_model = None


def load_model():
    """
    Load the trained Random Forest model.
    The model is loaded only once.
    """
    global _model

    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model file not found: {MODEL_PATH}"
            )

        _model = joblib.load(MODEL_PATH)

    return _model


def get_model_status():
    """
    Return model loading status.
    """
    return {
        "model_loaded": _model is not None,
        "model_name": "Random Forest",
        "model_path": str(MODEL_PATH)
    }

"""
PyTorch Opinion Drift Predictor — forecasts sentiment cascades from MiroFish checkpoints.
"""
import torch
import torch.nn as nn
import numpy as np

class OpinionDriftPredictor(nn.Module):
    def __init__(self, input_dim=5, hidden_dim=32):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Linear(hidden_dim // 2, 2),  # [drift_direction, confidence]
            nn.Tanh(),
        )

    def forward(self, x):
        return self.net(x)

def predict_opinion_drift(checkpoint: dict) -> dict:
    model = OpinionDriftPredictor()
    features = torch.tensor([[
        checkpoint.get("avg_sentiment", 0),
        checkpoint.get("opinion_clusters", 1) / 10.0,
        checkpoint.get("volatility_index", 0),
        checkpoint.get("step", 0) / max(checkpoint.get("total_steps", 1), 1),
        0.5,  # bias term
    ]], dtype=torch.float32)

    with torch.no_grad():
        output = model(features)
        drift = output[0][0].item()
        conf = abs(output[0][1].item())

    progress = checkpoint.get("step", 0) / max(checkpoint.get("total_steps", 1), 1)
    estimated_final = checkpoint.get("avg_sentiment", 0) + drift * (1 - progress)

    return {
        "drift_direction": round(max(-1, min(1, drift)), 4),
        "confidence": round(max(0, min(1, conf)), 4),
        "estimated_final_sentiment": round(max(-1, min(1, estimated_final)), 4),
    }

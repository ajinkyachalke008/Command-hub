"""
PyTorch Signal Classifier — detects anomalous satellite patterns.
"""
import torch
import torch.nn as nn
import numpy as np

class SignalAnomalyClassifier(nn.Module):
    def __init__(self, input_dim=16, hidden_dim=64, num_classes=4):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.ReLU(),
            nn.Linear(hidden_dim // 2, num_classes),
        )
        self.classes = ["NOMINAL", "JAMMED", "ANOMALY", "UNKNOWN"]

    def forward(self, x):
        return self.net(x)

    def predict(self, features: dict) -> dict:
        x = torch.tensor([
            features.get("signal_db", -100),
            features.get("alt_km", 0) / 40000,
            features.get("frequency_mhz", 0) / 12000,
            features.get("lat", 0) / 90,
            features.get("lon", 0) / 180,
        ] + [0.0] * 11, dtype=torch.float32).unsqueeze(0)

        with torch.no_grad():
            logits = self.forward(x)
            probs = torch.softmax(logits, dim=-1)
            idx = torch.argmax(probs).item()

        return {
            "predicted_status": self.classes[idx],
            "confidence": round(probs[0][idx].item(), 4),
            "probabilities": {c: round(p, 4) for c, p in zip(self.classes, probs[0].tolist())}
        }

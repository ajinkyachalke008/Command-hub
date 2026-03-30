# models/__init__.py — PyTorch Model Registry for IntelOps
"""
Complete PyTorch model registry for the IntelOps platform.
All AI inference pipelines run on PyTorch with zero dependency
on proprietary model APIs for core reasoning.
"""

import torch
import torch.nn as nn
from pathlib import Path
from typing import Optional


# ── SIGNAL INTELLIGENCE MODELS ──────────────────────────────────────────

class SignalClassifier(nn.Module):
    """
    Classifies satellite signals into 10 types using spectrogram features.
    Fine-tuned on SatNOGS decoded signal dataset.
    Input: [batch, 64] IQ feature vector
    Output: [batch, 10] class probabilities
    """
    CLASSES = ["beacon", "telemetry", "sstv", "fsk", "gfsk", "gmsk",
               "bpsk", "afsk", "lora", "unknown"]

    def __init__(self, input_dim: int = 64, num_classes: int = 10):
        super().__init__()
        self.backbone = nn.Sequential(
            nn.Linear(input_dim, 256), nn.BatchNorm1d(256), nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(256, 128), nn.BatchNorm1d(128), nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, 64), nn.ReLU(),
            nn.Linear(64, num_classes)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return torch.softmax(self.backbone(x), dim=-1)


class SignalAnomalyDetector(nn.Module):
    """
    Autoencoder-based anomaly detection on IQ streams.
    High reconstruction error = anomalous signal.
    """
    def __init__(self, input_dim: int = 128, latent_dim: int = 16):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 64), nn.ReLU(),
            nn.Linear(64, latent_dim)
        )
        self.decoder = nn.Sequential(
            nn.Linear(latent_dim, 64), nn.ReLU(),
            nn.Linear(64, input_dim)
        )

    def forward(self, x):
        z = self.encoder(x)
        x_hat = self.decoder(z)
        anomaly_score = torch.mean((x - x_hat) ** 2, dim=-1) * 100
        return {"reconstruction": x_hat, "anomaly_score": anomaly_score, "latent": z}


# ── INFRASTRUCTURE INTELLIGENCE MODELS ──────────────────────────────────

class InfraRiskGNN(nn.Module):
    """
    Graph Neural Network for infrastructure dependency risk scoring.
    Propagates risk through the infrastructure graph (Neo4j → PyG).
    Input: Node features [N, node_dim] + Edge index [2, E]
    Output: Node risk scores [N, 1]
    """
    def __init__(self, node_dim: int = 32, hidden_dim: int = 128, num_layers: int = 3):
        super().__init__()
        try:
            from torch_geometric.nn import GCNConv
            self.convs = nn.ModuleList([
                GCNConv(node_dim if i == 0 else hidden_dim, hidden_dim)
                for i in range(num_layers)
            ])
            self.risk_head = nn.Linear(hidden_dim, 1)
            self.uses_pyg = True
        except ImportError:
            # Fallback: simple MLP if PyG not available
            self.fallback = nn.Sequential(
                nn.Linear(node_dim, hidden_dim), nn.ReLU(),
                nn.Linear(hidden_dim, 1), nn.Sigmoid()
            )
            self.uses_pyg = False

    def forward(self, x, edge_index=None):
        if not self.uses_pyg or edge_index is None:
            return torch.sigmoid(self.fallback(x)) * 100
        for conv in self.convs:
            x = torch.relu(conv(x, edge_index))
        return torch.sigmoid(self.risk_head(x)) * 100


class InfraProximityRiskScorer(nn.Module):
    """
    Scores infrastructure risk based on proximity to other asset types.
    Fast, no graph required. Used for real-time scoring in sightline adapter.
    """
    def __init__(self, feature_dim: int = 32):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(feature_dim, 64), nn.ReLU(),
            nn.Linear(64, 32), nn.ReLU(),
            nn.Linear(32, 1), nn.Sigmoid()
        )

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        return self.net(features) * 100


# ── EVENT INTELLIGENCE MODELS ────────────────────────────────────────────

class EventLSTMCorrelator(nn.Module):
    """
    LSTM-based cross-stream event correlation.
    Input: [batch, seq_len, 8] signal time series
    Output: [batch, 1] correlation score
    """
    def __init__(self, input_size: int = 8, hidden_size: int = 256, num_layers: int = 3):
        super().__init__()
        self.lstm = nn.LSTM(
            input_size, hidden_size, num_layers,
            batch_first=True, dropout=0.2, bidirectional=True
        )
        self.attention = nn.MultiheadAttention(hidden_size * 2, num_heads=8, batch_first=True)
        self.classifier = nn.Sequential(
            nn.Linear(hidden_size * 2, 64), nn.ReLU(),
            nn.Linear(64, 1), nn.Sigmoid()
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        lstm_out, _ = self.lstm(x)
        attn_out, _ = self.attention(lstm_out, lstm_out, lstm_out)
        pooled = attn_out.mean(dim=1)
        return self.classifier(pooled)


class GeopoliticalRiskTransformer(nn.Module):
    """
    Transformer for geopolitical risk trajectory prediction.
    Takes 30-step history, predicts next 15 steps.
    """
    def __init__(self, feature_dim: int = 32, d_model: int = 128,
                 nhead: int = 8, num_layers: int = 4):
        super().__init__()
        self.input_proj = nn.Linear(feature_dim, d_model)
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model, nhead=nhead, dim_feedforward=512,
            dropout=0.1, batch_first=True
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)
        self.output_proj = nn.Linear(d_model, feature_dim)

    def forward(self, x: torch.Tensor, forecast_steps: int = 15) -> torch.Tensor:
        projected = self.input_proj(x)
        encoded = self.transformer(projected)
        predictions = []
        last = encoded[:, -1:, :]
        for _ in range(forecast_steps):
            pred = self.output_proj(last)
            predictions.append(pred)
            last = self.input_proj(pred)
        return torch.cat(predictions, dim=1)


# ── HUMAN INTELLIGENCE MODELS ────────────────────────────────────────────

class SwarmSentimentTransformer(nn.Module):
    """
    Predicts collective sentiment from individual agent state embeddings.
    Input: [batch, num_agents, agent_dim]
    Output: [batch, 1] collective sentiment [-1, 1]
    """
    def __init__(self, agent_dim: int = 64, d_model: int = 256, nhead: int = 8):
        super().__init__()
        self.agent_proj = nn.Linear(agent_dim, d_model)
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model, nhead=nhead, batch_first=True
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=2)
        self.cls_token = nn.Parameter(torch.randn(1, 1, d_model))
        self.head = nn.Sequential(
            nn.Linear(d_model, 64), nn.ReLU(),
            nn.Linear(64, 1), nn.Tanh()
        )

    def forward(self, agent_states: torch.Tensor) -> torch.Tensor:
        b = agent_states.size(0)
        projected = self.agent_proj(agent_states)
        cls = self.cls_token.expand(b, -1, -1)
        sequence = torch.cat([cls, projected], dim=1)
        encoded = self.transformer(sequence)
        cls_encoded = encoded[:, 0, :]
        return self.head(cls_encoded)


class OpinionDriftRNN(nn.Module):
    """
    Models how collective opinion drifts over simulation time.
    GRU-based, efficient for online inference during active simulations.
    """
    def __init__(self, input_dim: int = 8, hidden_dim: int = 64):
        super().__init__()
        self.gru = nn.GRU(input_dim, hidden_dim, batch_first=True)
        self.drift_head = nn.Linear(hidden_dim, input_dim)

    def forward(self, opinion_history: torch.Tensor, hidden=None):
        out, hidden = self.gru(opinion_history, hidden)
        drift = self.drift_head(out[:, -1, :])
        return drift, hidden


# ── CROSS-DOMAIN FUSION MODEL ────────────────────────────────────────────

class IntelOpsFusionModel(nn.Module):
    """
    Multi-modal fusion: Signal + Infra + Events + Human → Unified Threat Score.
    Core PyTorch model powering the OpenEnv reward signal.
    """
    THREAT_TYPES = [
        "military_escalation", "infrastructure_attack", "natural_disaster",
        "economic_crisis", "cyber_incident", "political_instability",
        "humanitarian_crisis", "information_warfare"
    ]

    def __init__(self):
        super().__init__()
        shared_dim = 64

        self.signal_encoder = self._make_encoder(64, shared_dim)
        self.infra_encoder = self._make_encoder(64, shared_dim)
        self.event_encoder = self._make_encoder(128, shared_dim)
        self.human_encoder = self._make_encoder(64, shared_dim)

        self.cross_attention = nn.MultiheadAttention(
            embed_dim=shared_dim, num_heads=8, dropout=0.1, batch_first=True
        )

        fusion_input = shared_dim * 4
        self.fusion_mlp = nn.Sequential(
            nn.Linear(fusion_input, 256), nn.LayerNorm(256), nn.GELU(),
            nn.Dropout(0.15),
            nn.Linear(256, 128), nn.LayerNorm(128), nn.GELU(),
            nn.Linear(128, 32)
        )

        self.threat_score_head = nn.Sequential(nn.Linear(32, 1), nn.Sigmoid())
        self.threat_type_head = nn.Linear(32, len(self.THREAT_TYPES))
        self.confidence_head = nn.Sequential(nn.Linear(32, 1), nn.Sigmoid())
        self.affected_regions_head = nn.Linear(32, 10)

    @staticmethod
    def _make_encoder(in_dim: int, out_dim: int) -> nn.Module:
        return nn.Sequential(
            nn.Linear(in_dim, out_dim * 2), nn.LayerNorm(out_dim * 2), nn.GELU(),
            nn.Dropout(0.1),
            nn.Linear(out_dim * 2, out_dim), nn.LayerNorm(out_dim)
        )

    def forward(
        self,
        signal_x: torch.Tensor,
        infra_x: torch.Tensor,
        event_x: torch.Tensor,
        human_x: torch.Tensor
    ) -> dict[str, torch.Tensor]:
        s = self.signal_encoder(signal_x)
        i = self.infra_encoder(infra_x)
        e = self.event_encoder(event_x)
        h = self.human_encoder(human_x)

        domains = torch.stack([s, i, e, h], dim=1)
        attended, attention_weights = self.cross_attention(domains, domains, domains)
        fused = attended.reshape(attended.size(0), -1)

        features = self.fusion_mlp(fused)

        return {
            "threat_score": self.threat_score_head(features) * 100,
            "threat_type": torch.softmax(self.threat_type_head(features), dim=-1),
            "confidence": self.confidence_head(features),
            "affected_regions": torch.sigmoid(self.affected_regions_head(features)),
            "domain_attention": attention_weights,
        }


# ── POLICY NETWORK (OpenEnv RL Agent) ──

class IntelOpsPolicyNet(nn.Module):
    """
    RL policy network for the OpenEnv gymnasium environment.
    Trained by the agent, not pre-trained.
    """
    def __init__(self, observation_dim: int = 320, action_dim: int = 32):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(observation_dim, 512), nn.LayerNorm(512), nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(512, 256), nn.LayerNorm(256), nn.ReLU(),
            nn.Linear(256, action_dim)
        )

    def forward(self, obs: torch.Tensor) -> torch.Tensor:
        return self.net(obs)


# ── MODEL REGISTRY ───────────────────────────────────────────────────────

REGISTRY = {
    "signal_classifier": SignalClassifier,
    "signal_anomaly": SignalAnomalyDetector,
    "infra_risk_gnn": InfraRiskGNN,
    "infra_proximity_risk": InfraProximityRiskScorer,
    "event_lstm_correlator": EventLSTMCorrelator,
    "geopolitical_risk_transformer": GeopoliticalRiskTransformer,
    "swarm_sentiment_transformer": SwarmSentimentTransformer,
    "opinion_drift_rnn": OpinionDriftRNN,
    "fusion_model": IntelOpsFusionModel,
    "policy_network": IntelOpsPolicyNet,
}


def load_model(
    model_name: str,
    checkpoint_path: Optional[str] = None,
    device: str = "cpu",
    **kwargs
) -> nn.Module:
    """Load a model from registry, optionally from checkpoint."""
    if model_name not in REGISTRY:
        raise ValueError(f"Unknown model: {model_name}. Available: {list(REGISTRY.keys())}")

    model = REGISTRY[model_name](**kwargs).to(device)

    if checkpoint_path and Path(checkpoint_path).exists():
        state_dict = torch.load(checkpoint_path, map_location=device, weights_only=True)
        model.load_state_dict(state_dict)
        model.eval()

    return model

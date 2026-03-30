# Model checkpoints directory
# PyTorch .pt checkpoint files go here
# These are NOT committed to git (see .gitignore)

# Expected checkpoints:
# - fusion_v1.pt          (IntelOpsFusionModel)
# - signal_clf_v1.pt      (SignalClassifier)
# - infra_risk_v1.pt      (InfraRiskGNN)
# - event_lstm_v1.pt      (EventLSTMCorrelator)
# - sentiment_v1.pt       (SwarmSentimentTransformer)

# Models will initialize with random weights if no checkpoint is found.
# Train models using the OpenEnv environment or standalone training scripts.

#!/usr/bin/env python3
"""
scripts/train_agent.py

Meta PyTorch OpenEnv Hackathon Submission.
Trains a Proximal Policy Optimization (PPO) Deep Reinforcement Learning
agent natively within the integrated IntelOps Gymnasium environment.
"""

import os
import sys
import argparse
import logging
from datetime import datetime

# Insert root to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from stable_baselines3 import PPO
    from stable_baselines3.common.callbacks import CheckpointCallback, EvalCallback
    from stable_baselines3.common.monitor import Monitor
    from stable_baselines3.common.vec_env import DummyVecEnv
except ImportError:
    print("Error: stable-baselines3 not installed. Run `pip install stable-baselines3[extra]`")
    sys.exit(1)

# Import the custom IntelOps environment we built in Phase 3
from openenv.intelops_env import IntelOpsEnv

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("intelops.rl.training")

TENSORBOARD_LOG_DIR = "./runs/tensorboard"
MODEL_CHECKPOINT_DIR = "./models/checkpoints/rl_agents"


def make_env():
    """Environment instantiation helper for Vectorized Environments."""
    # We run the environment in standalone/mock mode during rapid training
    # instead of blocking on Live Kafka streams for each micro-step computation.
    env = IntelOpsEnv(gateway_url=None)
    env = Monitor(env)  # Wraps env to log Episode Rewards to TensorBoard
    return env


def train(timesteps: int, model_name: str = "ppo_intelops_v1"):
    """
    Train a PPO Agent against the IntelOps Environment.
    Optimizes global stability (reward matrix: signal lock, infra health, low panic).
    """
    logger.info("Initializing Meta PyTorch OpenEnv Training Matrix...")
    
    os.makedirs(TENSORBOARD_LOG_DIR, exist_ok=True)
    os.makedirs(MODEL_CHECKPOINT_DIR, exist_ok=True)
    
    # Vectorize Environment
    vec_env = DummyVecEnv([make_env])
    
    # Callback to save checkpoints
    checkpoint_callback = CheckpointCallback(
        save_freq=5000,
        save_path=MODEL_CHECKPOINT_DIR,
        name_prefix=model_name
    )

    # Instantiate PyTorch PPO Agent
    # Policy: Multi-Layer Perceptron handling 320-dim state space
    model = PPO(
        "MlpPolicy",
        vec_env,
        verbose=1,
        tensorboard_log=TENSORBOARD_LOG_DIR,
        learning_rate=3e-4,
        n_steps=2048,
        batch_size=64,
        n_epochs=10,
        gamma=0.99,
        gae_lambda=0.95,
        clip_range=0.2,
        ent_coef=0.01,
        device="auto" # Auto detects CUDA if PyTorch is configured for GPU
    )

    logger.info(f"Model Architecture: PPO (MLP Policy)")
    logger.info(f"Learning Rate: {model.learning_rate}")
    logger.info(f"Starting Training Loop for {timesteps} iterations...")

    start_time = datetime.now()
    
    try:
        model.learn(
            total_timesteps=timesteps,
            callback=[checkpoint_callback],
            progress_bar=True,
            tb_log_name=model_name
        )
        
        # Save final agent parameters
        final_model_path = os.path.join(MODEL_CHECKPOINT_DIR, f"{model_name}_final")
        model.save(final_model_path)
        
        duration = datetime.now() - start_time
        logger.info(f"Training Complete! Duration: {duration}")
        logger.info(f"Final PyTorch weight checkpoint saved to: {final_model_path}.zip")
        logger.info("Run `tensorboard --logdir ./runs/tensorboard` to view reward curves.")

    except KeyboardInterrupt:
        logger.warning("Training aborted by user. Saving current checkpoint...")
        model.save(os.path.join(MODEL_CHECKPOINT_DIR, f"{model_name}_interrupted"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train IntelOps PPO Agent")
    parser.add_argument("--timesteps", type=int, default=20000, help="Total PyTorch training timesteps")
    parser.add_argument("--name", type=str, default="ppo_intelops_v1", help="Name of the model save file")
    
    args = parser.parse_args()
    train(args.timesteps, args.name)

# openenv/intelops_env.py
import os
import asyncio
from typing import Any
import gymnasium as gym
import numpy as np
import torch
import httpx

class IntelOpsEnv(gym.Env):
    """
    IntelOps Geopolitical Intelligence OpenEnv Environment.
    Observation: 320-dimensional flattened vector (64 + 64 + 128 + 64).
    Action: Focus region, trigger sim, domain attention, issue alerts.
    Reward: Multi-objective via PyTorch fusion model output.
    """
    metadata = {"render_modes": ["human", "json"], "render_fps": 1}

    def __init__(self, gateway_url: str = None, pytorch_device: str = None):
        super().__init__()
        self.gateway_url = gateway_url or os.getenv("GATEWAY_URL", "http://localhost:8000")
        self.device = torch.device(pytorch_device or os.getenv("PYTORCH_DEVICE", "cpu"))
        self.client = httpx.AsyncClient(timeout=10.0)
        self._step_count = 0
        self._last_obs = None
        
        # Flattened Observation Space: 320 dims total
        self.observation_space = gym.spaces.Box(
            low=-np.inf, high=np.inf, shape=(320,), dtype=np.float32
        )

        # Action space remains complex dict
        self.action_space = gym.spaces.Dict({
            "focus_region": gym.spaces.Box(low=np.array([-90, -180, -90, -180]), high=np.array([90, 180, 90, 180]), dtype=np.float32),
            "trigger_simulation": gym.spaces.Discrete(2),
            "domain_attention": gym.spaces.Box(low=0.0, high=1.0, shape=(4,), dtype=np.float32),
            "issue_alert": gym.spaces.Discrete(5) # 0=None, 1-4=Severity
        })

        try:
            from models import IntelOpsFusionModel
            self.fusion_model = IntelOpsFusionModel().to(self.device).eval()
        except ImportError:
            self.fusion_model = None

    def reset(self, seed=None, options=None):
        super().reset(seed=seed)
        self._step_count = 0
        obs = asyncio.run(self._fetch_flattened_observation())
        return obs, {"step": 0, "status": "reset_complete"}

    def step(self, action):
        asyncio.run(self._execute_action(action))
        self._step_count += 1
        obs = asyncio.run(self._fetch_flattened_observation())
        reward = self._compute_reward(obs, action)
        return obs, reward, False, False, {"step": self._step_count}

    async def _fetch_flattened_observation(self) -> np.ndarray:
        endpoints = {
            "signal": f"{self.gateway_url}/api/v1/signal/state",
            "infra": f"{self.gateway_url}/api/v1/infra/state",
            "events": f"{self.gateway_url}/api/v1/events/state",
            "human": f"{self.gateway_url}/api/v1/human/state",
        }
        
        results = {}
        for domain, url in endpoints.items():
            try:
                resp = await self.client.get(url)
                data = resp.json().get("data", [])
                results[domain] = data if isinstance(data, list) else []
            except Exception:
                results[domain] = []

        # Pad or truncate to fixed sizes
        sig = np.pad(np.array(results["signal"][:64], dtype=np.float32), (0, max(0, 64 - len(results["signal"]))))
        inf = np.pad(np.array(results["infra"][:64], dtype=np.float32), (0, max(0, 64 - len(results["infra"]))))
        evt = np.pad(np.array(results["events"][:128], dtype=np.float32), (0, max(0, 128 - len(results["events"]))))
        hum = np.pad(np.array(results["human"][:64], dtype=np.float32), (0, max(0, 64 - len(results["human"]))))

        return np.concatenate([sig, inf, evt, hum])

    def _compute_reward(self, obs: np.ndarray, action: dict) -> float:
        # Obs layout: [0:64] signal, [64:128] infra, [128:256] events, [256:320] human
        threat_score = 0.0
        if self.fusion_model:
            with torch.no_grad():
                res = self.fusion_model(
                    torch.tensor(obs[0:64]).unsqueeze(0).to(self.device),
                    torch.tensor(obs[64:128]).unsqueeze(0).to(self.device),
                    torch.tensor(obs[128:256]).unsqueeze(0).to(self.device),
                    torch.tensor(obs[256:320]).unsqueeze(0).to(self.device)
                )
                threat_score = res["threat_score"].item()
        else:
            threat_score = float(np.mean(obs)) * 100.0

        alert_level = int(action.get("issue_alert", 0))
        reward = 0.0
        
        # Penalize missing critical threats
        if threat_score > 75.0 and alert_level == 0:
            reward -= 50.0
        # Reward appropriate alerts
        elif threat_score > 75.0 and alert_level > 0:
            reward += 10.0
        # Penalize false alarms
        elif threat_score < 40.0 and alert_level > 0:
            reward -= 5.0
            
        # Time penalty for prolonged threats
        if threat_score > 80.0:
            reward -= 1.0

        return reward

    async def _execute_action(self, action: dict):
        if action.get("trigger_simulation") == 1:
            try: await self.client.post(f"{self.gateway_url}/api/v1/human/simulate")
            except: pass

gym.register(id="IntelOps-v1", entry_point="openenv.intelops_env:IntelOpsEnv")

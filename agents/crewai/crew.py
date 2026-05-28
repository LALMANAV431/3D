"""CrewAI crew wiring for TourFlow.

Run with:
    python agents/crewai/main.py

Reads agent + task configs from agents/crewai/config/*.yaml.
"""

from pathlib import Path

import yaml
from crewai import Agent, Crew, Process, Task

CONFIG_DIR = Path(__file__).parent / "config"


def _load(name: str) -> dict:
    with open(CONFIG_DIR / name, "r", encoding="utf-8") as f:
        return yaml.safe_load(f)


def build_crew() -> Crew:
    agents_cfg = _load("agents.yaml")
    tasks_cfg = _load("tasks.yaml")

    agents: dict[str, Agent] = {
        key: Agent(
            role=cfg["role"].strip(),
            goal=cfg["goal"].strip(),
            backstory=cfg["backstory"].strip(),
            allow_delegation=key == "ceo",
            verbose=True,
        )
        for key, cfg in agents_cfg.items()
    }

    tasks: list[Task] = [
        Task(
            description=cfg["description"].strip(),
            expected_output=cfg["expected_output"].strip(),
            agent=agents[cfg["agent"]],
        )
        for cfg in tasks_cfg.values()
    ]

    return Crew(
        agents=list(agents.values()),
        tasks=tasks,
        process=Process.sequential,
        verbose=True,
    )

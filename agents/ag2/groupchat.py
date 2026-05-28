"""AG2 (formerly AutoGen) group chat for solving hard TourFlow problems.

Run with:
    python agents/ag2/groupchat.py "How should we cache .ply files at the edge?"
"""

import os
import sys

from autogen import AssistantAgent, UserProxyAgent, GroupChat, GroupChatManager

LLM_CONFIG = {
    "config_list": [
        {
            "model": "gpt-4o",
            "api_key": os.environ.get("OPENAI_API_KEY"),
        }
    ],
    "temperature": 0.3,
}


def main(question: str) -> None:
    architect = AssistantAgent(
        name="Architect",
        system_message=(
            "You are the system architect for TourFlow. Reason about "
            "scalability, cost, and trade-offs."
        ),
        llm_config=LLM_CONFIG,
    )
    three_d = AssistantAgent(
        name="ThreeDEngineer",
        system_message=(
            "You are the 3D graphics engineer. You know PlayCanvas, "
            "SuperSplat, and WebXR cold."
        ),
        llm_config=LLM_CONFIG,
    )
    backend = AssistantAgent(
        name="BackendEngineer",
        system_message=(
            "You are the backend engineer. Supabase, Postgres, RLS, "
            "Inngest, Vercel."
        ),
        llm_config=LLM_CONFIG,
    )
    user = UserProxyAgent(
        name="ProductOwner",
        human_input_mode="NEVER",
        max_consecutive_auto_reply=2,
        code_execution_config=False,
    )

    chat = GroupChat(
        agents=[user, architect, three_d, backend],
        messages=[],
        max_round=8,
    )
    manager = GroupChatManager(groupchat=chat, llm_config=LLM_CONFIG)
    user.initiate_chat(manager, message=question)


if __name__ == "__main__":
    q = sys.argv[1] if len(sys.argv) > 1 else "How should we stream .ply files efficiently to mobile clients?"
    main(q)

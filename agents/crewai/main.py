"""Entry point for running the TourFlow CrewAI crew."""

from crew import build_crew


def main() -> None:
    crew = build_crew()
    result = crew.kickoff()
    print("\n=== Crew result ===\n")
    print(result)


if __name__ == "__main__":
    main()

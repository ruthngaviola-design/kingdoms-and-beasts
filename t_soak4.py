"""Compatibility entry point for the 20,000-tick simulation soak test."""
import asyncio

from t_phase1 import main


if __name__ == "__main__":
    asyncio.run(main())

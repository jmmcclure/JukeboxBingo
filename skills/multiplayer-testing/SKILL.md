---
name: multiplayer-testing
description: >-
  Guides testing of real-time multiplayer features — SignalR hub testing,
  race condition detection, connection lifecycle, and concurrent player actions.
  Activate when testing multiplayer features, debugging connection issues,
  or validating real-time synchronization.
---

# Multiplayer Testing

Testing real-time multiplayer games built on SignalR.

## When to Use

- Testing SignalR hub methods
- Debugging race conditions in concurrent player actions
- Validating connection/disconnection/reconnection flows
- Testing room lifecycle (create, join, leave, destroy)
- Verifying state synchronization across clients
- Load testing multiplayer features

## How to Use

1. **Unit test game logic** — Test Core game rules independently of SignalR
2. **Test hub methods** — Mock SignalR context, test each hub method in isolation
3. **Test concurrency** — Simulate concurrent player actions, verify GameLock prevents races
4. **Test connection lifecycle** — Simulate connect, disconnect (graceful + abrupt), reconnect within window
5. **Test state sync** — Verify all connected clients receive consistent state updates
6. **Integration test** — Full SignalR hub tests with in-memory test server

## Guidelines

- Always test with GameLock/semaphore concurrency patterns
- Test the 60-second rejoin window edge cases
- Test the 2-minute AFK auto-forfeit timer
- Simulate network delays and out-of-order messages
- Test with maximum player count
- Verify room cleanup after all players disconnect

## Anti-Patterns

- Testing multiplayer logic only with single-player scenarios
- Ignoring race conditions because "they rarely happen"
- Not testing disconnection mid-action
- Skipping concurrent access tests for shared game state

# 2. How plugins extend the API

Status: accepted

## Context

A plugin brings routes and reacts to events. It must be possible to switch it off while the server runs, and a failure must stay inside it.

## Options

| Option                                                      | For                                            | Against                                                                         |
| ----------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| **A. Plugins as NestJS modules**                            | Plugins can use everything in Nest             | Nest cannot remove a module while it runs, and every plugin depends on Nest     |
| **B. Plain objects in the same process, with an event bus** | Small contract, easy to switch off and to test | One process: a plugin that blocks the CPU blocks everything                     |
| **C. One service per plugin**                               | Real isolation, own deployment                 | Network, deployment and monitoring for each plugin, too much for two small ones |

## Decision

Option B. A plugin exports an object with `routes` and `eventHandlers`. One controller receives all plugin requests and finds the handler through the registry. Plugins talk to each other only through events.

- To disable a plugin, the host removes its object from the registry and its handlers from the bus.
- The host calls plugin code only through `runSafely`.
- Plugins never see NestJS, so the host can change without changing them.

## What we give up

- An endless loop or too much memory in one plugin affects the server.
- Plugins cannot use Nest features such as guards and pipes.
- Events live in memory. They are lost when the process stops.

## When to change it

Option C for a plugin that needs its own scaling or is not trusted. The contract only passes plain data, so the host could call such a plugin over HTTP.

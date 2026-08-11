# Feature-Sliced Design layer — imports only from layers below it (ADR 0002).

`app` is the top layer: app-wide entry, providers, routing, global styles. It may
import from every layer below (pages → widgets → features → entities → shared) but
nothing may import from it.

# Runtime

The single fixed-tick simulation in web/world.js drives both projections. Ten-minute days at 1× include staggered supper after tick 444 and bedtime after tick 492. People finish their current trip before taking a break. The home assignment walks available beds in building order. Recipe inputs are deducted on assignment and carried to the site. Dismantling returns reserved inputs subject to capacity. Completed output becomes cargo until delivery.

In web/art.js the shared xy projection raises the upper plots by 32 logical pixels. Cached land and queued sprites share the projection. The street uses origin, destination and remaining route length to interpolate a simplified journey. Both views share citizen drawing, building operation and weather state. pack.py embeds all web resources locally. build.command produces Hearth3.app with a distinct bundle identifier.

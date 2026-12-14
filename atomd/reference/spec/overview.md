# Plugin overview

An atomd plugin is an NSH TSX app. atomd runs it in an NSH engine of its own
(one QuickJS VM per plugin), with no surface of its own. The plugin talks to
atomd through NSH's host channel (`host` from `"nsh"`). It reaches files,
processes and the network only through the NSH standard modules, as far as
its capabilities allow. It shows UI by sending atomd declarative views, which
atomd draws in its own style.

Everything that enforces this is NSH's runtime:
- capability checks (declared by the plugin and granted by atomd);
- VM limits;
- release hardening.

atomd adds the API the host channel serves, and the views it draws.

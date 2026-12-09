package Goo.Widgets

import Goo
import System
import System.Collections.Generic

/// Selects the modifier label convention used to format keyboard shortcuts.
public enum KbdPlatform {
    /// Uses the modifier labels for the current operating system.
    Auto;
    /// Uses Windows modifier labels.
    Windows;
    /// Uses Linux modifier labels.
    Linux;
    /// Uses macOS modifier symbols.
    MacOS
}

/// Describes a display-only physical key and modifier chord.
public data struct KeyChord {
    private var key Key
    private var modifiers KeyModifiers

    /// Initializes an empty key chord.
    public init() { }

    /// Initializes a key chord with a key and optional modifiers.
    public init(key Key, modifiers KeyModifiers = default(KeyModifiers)) {
        this.key = key
        this.modifiers = modifiers
    }

    /// Gets or initializes the physical key.
    public prop Key Key {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the modifier flags.
    public prop Modifiers KeyModifiers {
        get -> modifiers;
        init -> modifiers = value
    }
}

/// Displays keyboard shortcuts as keycaps or plain monospace text without registering bindings.
public data struct Kbd {
    private var key string?
    private var shortcut string?
    private var keys IReadOnlyList[KeyChord]?
    private var platform KbdPlatform
    private var keycaps bool?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes an empty shortcut display.
    public init() { }

    /// Initializes a shortcut display from a preformatted shortcut string.
    public init(shortcut string) {
        this.shortcut = shortcut
    }

    /// Initializes a shortcut display from a single key and optional modifiers.
    public init(key Key, modifiers KeyModifiers = default(KeyModifiers)) {
        keys = []KeyChord{KeyChord(key, modifiers)}
    }

    /// Gets or initializes the reconciliation key.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes a preformatted shortcut string.
    public prop Shortcut string? {
        get -> shortcut;
        init -> shortcut = value
    }
    /// Gets or initializes ordered key chords formatted for Platform.
    public prop Keys IReadOnlyList[KeyChord]? {
        get -> keys;
        init -> keys = value
    }
    /// Gets or initializes the platform modifier convention. Auto uses the current operating system.
    public prop Platform KbdPlatform {
        get -> platform;
        init -> platform = value
    }
    /// Gets or initializes whether keys render in individual keycap frames. Nil defaults to true.
    public prop Keycaps bool? {
        get -> keycaps;
        init -> keycaps = value
    }
    /// Gets or initializes the accessible name override.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override layered over the default style and theme classes.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this keyboard shortcut display.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        let showKeycaps = keycaps != false
        let labels = List[string]()
        if let text = shortcut && !String.IsNullOrWhiteSpace(text) {
            labels.Add(text)
        }
        if let chords = keys {
            for chord in chords {
                labels.Add(Label(chord, platform))
            }
        }
        let root = Row{
            Key: key,
            AlignItems: AlignItems.Center,
            Gap: tokens.Spacing,
            Class: className,
            BasedOn: style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Text,
                Name: accessibilityName ?? String.Join(", ", labels),
            },
        }
        for label in labels {
            if !showKeycaps {
                root.Add(Text{Content: label, DefaultStyle: tokens.KbdPlainDefault, Class: "code muted",})
                continue
            }
            for part in label.Split("+") {
                root.Add(Container{DefaultStyle: tokens.KbdCapDefault, Class: "code", Text(part),})
            }
        }
        return root
    }

    /// Converts a keyboard shortcut display into a Goo element tree.
    public func operator implicit(widget Kbd) Blob -> widget.Build()

    shared {
        /// Formats a key and modifier set for the selected platform.
        public func Format(
            key Key,
            modifiers KeyModifiers = default(KeyModifiers),
            platform KbdPlatform = KbdPlatform.Auto
        ) string {
            let mac = platform == KbdPlatform.MacOS || platform == KbdPlatform.Auto && OperatingSystem.IsMacOS()
            let parts = List[string]()
            if modifiers.HasCtrl {
                parts.Add(mac ? "⌃" : "Ctrl")
            }
            if modifiers.HasAlt {
                parts.Add(mac ? "⌥" : "Alt")
            }
            if modifiers.HasShift {
                parts.Add(mac ? "⇧" : "Shift")
            }
            if modifiers.HasSuper {
                parts.Add(mac ? "⌘" : "Super")
            }
            let keyName = switch key {
                case Key.KeypadEnter: "Enter"
                case Key.Space: "Space"
                case Key.Escape: "Esc"
                default: key.ToString()
            }
            parts.Add(keyName)
            return String.Join(mac ? "" : "+", parts)
        }

        /// Formats a key chord for the selected platform.
        public func Label(chord KeyChord, platform KbdPlatform = KbdPlatform.Auto) string ->
        Format(chord.Key, chord.Modifiers, platform)
    }
}

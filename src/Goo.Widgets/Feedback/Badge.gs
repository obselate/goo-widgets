package Goo.Widgets

import Goo
import System

/// Displays a status dot, text pill, capped count, or operational status indicator.
public data struct Badge {
    private var key string?
    private var content string?
    private var count int32?
    private var maxCount int32?
    private var tone Tone
    private var status StatusState?
    private var anchor Blob?
    private var live bool
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Initializes a default neutral dot badge.
    public init() { }

    /// Initializes a text pill badge with content and an optional semantic tone.
    public init(content string, tone Tone = Tone.Neutral) {
        this.content = content
        this.tone = tone
    }

    /// Initializes a numeric count badge with an optional semantic tone.
    public init(count int32, tone Tone = Tone.Neutral) {
        this.count = count
        this.tone = tone
    }

    /// Gets or initializes the stable key within the sibling list.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the badge text when Count is nil, or the label override in status mode.
    public prop Content string? {
        get -> content;
        init -> content = value
    }
    /// Gets or initializes the displayed numeric count, capped by MaxCount with a plus suffix.
    public prop Count int32? {
        get -> count;
        init -> count = value
    }
    /// Gets or initializes the count cap before showing a plus suffix. Nil uses 99.
    public prop MaxCount int32? {
        get -> maxCount;
        init -> maxCount = value
    }
    /// Gets or initializes the semantic color tone resolved through the active theme.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets or initializes the operational status state. When set, renders a status indicator row.
    public prop Status StatusState? {
        get -> status;
        init -> status = value
    }
    /// Gets or initializes the anchor content over which this badge is positioned.
    public prop Anchor Blob? {
        get -> anchor;
        init -> anchor = value
    }
    /// Gets or initializes whether changes are announced as a polite live region.
    public prop Live bool {
        get -> live;
        init -> live = value
    }
    /// Gets or initializes the accessible name override.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes extra space-separated theme class tokens applied to the badge root.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes an optional style override applied through BasedOn.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Builds a fresh Goo element tree for this badge.
    public func Build() Blob {
        let tokens = WidgetStyles.Read()
        if let anchor = Anchor {
            let isDot = Count == nil && Content == nil && Status == nil
            let badge = (this with{Anchor = nil, Key = nil}).buildBadge(tokens, true)
            badge.Position = PositionType.Absolute
            badge.Top = isDot ? -3.0 : -6.0
            badge.End = isDot ? -3.0 : -6.0
            return Container{Key: Key, Position: PositionType.Relative, anchor, badge,}
        }
        return buildBadge(tokens, false)
    }

    /// Converts a Badge directly into a Goo Blob tree.
    public func operator implicit(widget Badge) Blob -> widget.Build()

    private func buildBadge(tokens WidgetTokens, anchored bool) Element {
        let liveMode = Live ? AccessibilityLive.Polite : AccessibilityLive.Off
        if let status = Status {
            let effectiveTone = Tone != Tone.Neutral ? Tone : tokens.StatusTone(status)
            let label = Content ?? status.ToString()
            let indicator Blob = if status == StatusState.Running {
                Spinner(14.0, label).Build()
            } else {
                Container{
                    DefaultStyle: tokens.BadgeDotDefault(effectiveTone),
                    Accessibility: Accessibility{Hidden: true},
                }
            }
            return Row{
                Key: Key,
                HitTestSelf: !anchored,
                AlignItems: AlignItems.Center,
                Gap: tokens.Spacing,
                Class: WidgetStyles.MergeClass(tokens.SoftToneClass(effectiveTone), Class),
                BasedOn: Style,
                Accessibility: Accessibility{
                    Role: AccessibilityRole.Status,
                    Name: AccessibilityName ?? label,
                    Live: liveMode,
                },
                indicator,
                Text{Content: label, DefaultStyle: tokens.CaptionTextDefault},
            }
        }
        if Count == nil && Content == nil {
            let semantics = if let name = AccessibilityName {
                Accessibility{Role: AccessibilityRole.Status, Name: name, Live: liveMode}
            } else {
                Accessibility{Role: AccessibilityRole.None, Hidden: true}
            }
            return Container{
                Key: Key,
                HitTestSelf: !anchored,
                DefaultStyle: anchored ? tokens.BadgeAnchoredDotDefault(Tone) : tokens.BadgeDotDefault(Tone),
                Class: Class,
                BasedOn: Style,
                Accessibility: semantics,
            }
        }
        let text = if let c = Count {
            let cap = MaxCount ?? 99
            c > cap ? "${cap}+" : c.ToString()
        } else {
            Content ?? ""
        }
        let a11yName = AccessibilityName ??
            (
            if let c = Count {
                c.ToString()
            } else {
                text
            }
        )
        return Container{
            Key: Key,
            HitTestSelf: !anchored,
            DefaultStyle: anchored ? tokens.BadgeSolidDefault(Tone) : tokens.BadgePillDefault(Tone),
            Class: anchored ? Class : WidgetStyles.MergeClass(tokens.SoftToneClass(Tone), Class),
            BasedOn: Style,
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Accessibility: Accessibility{Role: AccessibilityRole.Status, Name: a11yName, Live: liveMode,},
            Text{Content: text},
        }
    }
}

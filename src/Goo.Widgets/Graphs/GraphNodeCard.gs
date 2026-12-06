package Goo.Widgets.Graphs

import Goo
import Goo.Widgets
import System

/// Reusable graph node presentation with caller-owned content and pointer handlers.
public data struct GraphNodeCard {
    /// Node rendered by the card.
    var Node GraphNode
    /// Whether the card uses its selected appearance.
    var Selected bool
    /// Card center in screen coordinates. Nil resolves to Node.Position.
    var Center Point?
    /// Card width in logical pixels. Nil resolves to 160.0.
    var Width float64?
    /// Card height in logical pixels. Nil resolves to 64.0.
    var Height float64?
    /// Card padding. Nil uses the theme's control padding.
    var Padding float64?
    /// Card corner radius. Nil uses the theme's panel radius.
    var BorderRadius float64?
    /// Card border width. Nil uses the theme's border width.
    var BorderWidth float64?
    /// Unselected background color. Nil uses the nearest theme.
    var BackgroundColor Color?
    /// Selected background color. Nil uses the nearest theme.
    var SelectedBackgroundColor Color?
    /// Unselected border color. Nil uses the nearest theme.
    var BorderColor Color?
    /// Selected border color. Nil uses the nearest theme.
    var SelectedBorderColor Color?
    /// Inherited content foreground. Nil uses the nearest theme. Explicit child colors win.
    var ForegroundColor Color?
    /// Optional base style for the card root.
    var RootStyle Style?
    /// Receives keyboard and accessibility activation requests.
    var OnClick Action?
    /// Receives pointer presses on the card.
    var OnPointerDown Action[PointerEvent]?
    /// Receives pointer movement captured by the card.
    var OnPointerMove Action[PointerEvent]?
    /// Receives pointer releases captured by the card.
    var OnPointerUp Action[PointerEvent]?
    /// Receives pointer cancellation captured by the card.
    var OnPointerCancel Action[PointerEvent]?

    /// Builds the graph node card.
    public func Build() Container {
        let theme = WidgetTheme.Read()
        let width = Width ?? 160.0
        let height = Height ?? 64.0
        let padding = Padding ?? theme.ControlPadding
        let borderRadius = BorderRadius ?? theme.PanelRadius!!
        let borderWidth = BorderWidth ?? theme.BorderWidth
        let center = Center ?? Node.Position
        if String.IsNullOrWhiteSpace(Node.Id) {
            throw ArgumentException("Node identity must be nonempty.", "Node")
        }
        if String.IsNullOrWhiteSpace(Node.Label) {
            throw ArgumentException("Node label must be nonempty.", "Node")
        }
        if !Double.IsFinite(width) || width <= 0.0 {
            throw ArgumentOutOfRangeException("Width")
        }
        if !Double.IsFinite(height) || height <= 0.0 {
            throw ArgumentOutOfRangeException("Height")
        }
        if !Double.IsFinite(center.X) || !Double.IsFinite(center.Y) {
            throw ArgumentOutOfRangeException("Center")
        }
        if !Double.IsFinite(padding) || padding < 0.0 {
            throw ArgumentOutOfRangeException("Padding")
        }
        if !Double.IsFinite(borderRadius) || borderRadius < 0.0 {
            throw ArgumentOutOfRangeException("BorderRadius")
        }
        if !Double.IsFinite(borderWidth) || borderWidth < 0.0 {
            throw ArgumentOutOfRangeException("BorderWidth")
        }
        let foreground = ForegroundColor ?? (Selected ? theme.OnAccentColor: theme.TextColor)
        let content = Node.Content ??
        Text{
            Content: Node.Label,
            Color: foreground,
            FontFamily: theme.FontFamily,
            FontSize: theme.FontSize,
            FontWeight: theme.LabelFontWeight,
            TextWrap: TextWrap.NoWrap,
            TextTrimming: TextTrimming.Ellipsis,
        }
        let card = Container{
            LineHeight: theme.LineHeight,
            Color: foreground,
            Key: "graph-node-" + Node.Id,
            Position: PositionType.Absolute,
            Left: center.X - width * 0.5,
            Top: center.Y - height * 0.5,
            Width: width,
            Height: height,
            Padding: padding,
            BorderRadius: borderRadius,
            BorderWidth: borderWidth,
            BorderColor: if Selected {
                SelectedBorderColor ?? theme.AccentColor
            } else {
                BorderColor ?? theme.BorderColor
            },
            BackgroundColor: if Selected {
                SelectedBackgroundColor ?? theme.AccentColor
            } else {
                BackgroundColor ?? theme.PanelColor
            },
            AlignItems: AlignItems.Center,
            JustifyContent: JustifyContent.Center,
            Focusable: true,
            HoverStyle: Style{BackgroundColor: Selected ? SelectedBackgroundColor ?? theme.AccentColor: BackgroundColor ?? theme.PanelColor},
            ActiveStyle: Style{BackgroundColor: Selected ? SelectedBackgroundColor ?? theme.AccentColor: BackgroundColor ?? theme.PanelColor},
            TransitionMs: theme.TransitionMs,
            TransitionEasing: Easing.EaseOut,
            TransitionProperties: theme.InteractionTransitions,
            BasedOn: RootStyle,
            Cursor: Cursor.Pointer,
            Accessibility: Accessibility{Role: AccessibilityRole.Button, Name: Node.Label, Selected: Selected,},
            OnClick: OnClick,
            OnPointerDown: OnPointerDown,
            OnPointerMove: OnPointerMove,
            OnPointerUp: OnPointerUp,
            OnPointerCancel: OnPointerCancel,
            content,
        }
        theme.ApplyInteraction(card, InteractionFamily.Button, Selected)
        WidgetKeyBindings.BindActivation(card)
        return card
    }
}

/// Builds a fresh Goo tree for a Blob slot.
public func operator implicit (w GraphNodeCard) Blob -> w.Build()

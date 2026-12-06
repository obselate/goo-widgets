package Goo.Widgets.Inputs

import Goo
import Goo.Widgets

/// A square upload tile with body, status strip, action overlay, and custom container factories.
public data struct UploadTile {
    /// Hosted primary body content element.
    var Body Blob?
    /// Hosted status bar content element.
    var Status Blob?
    /// Hosted action element placed at top-right.
    var Action Blob?
    /// Whether the upload is in a failed state.
    var Failed bool
    /// Accessible name for the tile group. Nil resolves to empty string.
    var AccessibilityName string?
    /// Tile width and height in logical pixels. Nil resolves to 160.0.
    var Size float64?
    /// Background color of the tile. Nil uses the nearest theme.
    var BackgroundColor Color?
    /// Border color in normal state. Nil uses the nearest theme.
    var BorderColor Color?
    /// Border color when Failed is true. Nil uses the nearest theme.
    var FailedBorderColor Color?
    /// Background color of the bottom status strip. Nil uses the nearest theme.
    var StatusBackgroundColor Color?
    /// Uniform padding inside the body container. Nil resolves to 12.0.
    var Padding float64?
    /// Horizontal padding inside the status container. Nil resolves to 10.0.
    var StatusPaddingHorizontal float64?
    /// Vertical padding inside the status container. Nil resolves to 8.0.
    var StatusPaddingVertical float64?
    /// Border stroke width. Nil resolves to 1.0.
    var BorderWidth float64?
    /// Corner radius of the tile. Nil resolves to 10.0.
    var BorderRadius float64?
    /// Inset of the action overlay from the top and right edges. Nil resolves to 8.0.
    var ActionInset float64?
    /// Transition duration in milliseconds. Nil uses theme motion. Explicit zero is preserved.
    var TransitionMs float64?
    /// Easing function for tile transitions. Nil resolves to Easing.EaseOut.
    var TransitionEasing Easing?
    /// Tile opacity. Nil resolves to 1.0.
    var Opacity float64?
    /// Transform applied to the tile root. Nil resolves to identity.
    var Transform PanelTransform?
    /// Custom factory for the body container. Receives resolved props and raw Body.
    /// Return a fresh element or the supplied default.
    var CreateBody Func[UploadTile, Blob?, Container]?
    /// Custom factory for the status container. Receives resolved props and raw Status.
    /// Return a fresh element or the supplied default.
    var CreateStatus Func[UploadTile, Blob?, Container]?
    /// Custom factory for the root Container. Receives resolved props, body container, status container, and Action.
    /// Return a fresh element or the supplied default.
    var CreateRoot Func[UploadTile, Container, Container?, Blob?, Container]?

    /// Builds a fresh Goo element tree after resolving props and factories.
    public func Build() Blob {
        let theme = WidgetTheme.Read()
        let bodySlot = Body
        let statusSlot = Status
        let actionSlot = Action
        let createBody = CreateBody
        let createStatus = CreateStatus
        let createRoot = CreateRoot

        let resolved = this with{
            AccessibilityName = AccessibilityName ?? "",
            Size = Size ?? 160.0,
            BackgroundColor = BackgroundColor ?? theme.PanelColor,
            BorderColor = BorderColor ?? theme.BorderColor,
            FailedBorderColor = FailedBorderColor ?? theme.DangerColor,
            StatusBackgroundColor = StatusBackgroundColor ?? theme.PanelColor,
            Padding = Padding ?? theme.PanelPadding,
            StatusPaddingHorizontal = StatusPaddingHorizontal ?? theme.ControlPadding,
            StatusPaddingVertical = StatusPaddingVertical ?? theme.Spacing * 2.0,
            BorderWidth = BorderWidth ?? theme.BorderWidth,
            BorderRadius = BorderRadius ?? theme.PanelRadius!!,
            ActionInset = ActionInset ?? theme.Spacing * 2.0,
            TransitionMs = TransitionMs ?? theme.TransitionMs,
            TransitionEasing = TransitionEasing ?? Easing.EaseOut,
            Opacity = Opacity ?? 1.0,
            Transform = Transform ?? PanelTransform{},
            CreateBody = nil,
            CreateStatus = nil,
            CreateRoot = nil,
        }

        let bodyContainer = if let createBody = createBody {
            createBody(resolved, bodySlot)
        } else {
            let body = Container{
                Width: Percent(100.0),
                FlexGrow: 1.0,
                JustifyContent: JustifyContent.Center,
                AlignItems: AlignItems.Center,
                Padding: resolved.Padding!!,
            }
            if let bodySlot = bodySlot {
                body.Children.Add(bodySlot)
            }
            body
        }

        var statusContainer Container? = nil
        if let statusSlot = statusSlot {
            if let createStatus = createStatus {
                statusContainer = createStatus(resolved, statusSlot)
            } else {
                statusContainer = Container{
                    Width: Percent(100.0),
                    BackgroundColor: resolved.StatusBackgroundColor!!,
                    Padding: Edges(resolved.StatusPaddingVertical!!, resolved.StatusPaddingHorizontal!!),
                }
                statusContainer.Children.Add(statusSlot)
            }
        }

        if let createRoot = createRoot {
            return createRoot(resolved, bodyContainer, statusContainer, actionSlot)
        }

        let borderColor = if resolved.Failed {
            resolved.FailedBorderColor!!
        } else {
            resolved.BorderColor!!
        }
        let root = Container{
            Width: resolved.Size!!,
            Height: resolved.Size!!,
            Position: PositionType.Relative,
            FlexDirection: FlexDirection.Column,
            BackgroundColor: resolved.BackgroundColor!!,
            BorderColor: borderColor,
            BorderWidth: resolved.BorderWidth!!,
            BorderRadius: resolved.BorderRadius!!,
            Opacity: resolved.Opacity!!,
            Transform: resolved.Transform!!,
            TransitionMs: resolved.TransitionMs!!,
            TransitionEasing: resolved.TransitionEasing!!,
            Overflow: Overflow.Hidden,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Group,
                Name: resolved.AccessibilityName ?? "",
                Invalid: resolved.Failed,
            },
        }

        let wrapBody = Container{Key: "body", Width: Percent(100.0), FlexGrow: 1.0}
        wrapBody.Children.Add(bodyContainer)
        root.Children.Add(wrapBody)

        if let statusContainer = statusContainer {
            let wrapStatus = Container{Key: "status", Width: Percent(100.0)}
            wrapStatus.Children.Add(statusContainer)
            root.Children.Add(wrapStatus)
        }

        if let actionSlot = actionSlot {
            let wrapAction = Container{
                Key: "action",
                Position: PositionType.Absolute,
                Top: resolved.ActionInset!!,
                Right: resolved.ActionInset!!,
            }
            wrapAction.Children.Add(actionSlot)
            root.Children.Add(wrapAction)
        }

        return root
    }
}

/// Builds a fresh Goo tree for a Blob slot.
public func operator implicit (w UploadTile) Blob -> w.Build()

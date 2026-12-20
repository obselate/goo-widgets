package Goo.Widgets

import Goo
import System
import System.Globalization

/// Selects the unit used for a split pane's controlled first-pane size.
public enum SplitUnit {
    /// Expresses the first pane size as a ratio of available space.
    Ratio;
    /// Expresses the first pane size in logical pixels.
    Pixels
}

/// Displays two resizable panes separated by a draggable and keyboard-adjustable divider.
public data struct SplitPane {
    private var key string?
    private var handle ElementHandle?
    private var first Blob?
    private var second Blob?
    private var value float64
    private var unit SplitUnit
    private var orientation AccessibilityOrientation?
    private var minimumFirst float64
    private var minimumSecond float64
    private var step float64?
    private var disabled bool
    private var onChange Action[float64]?
    private var onCommit Action[float64]?
    private var accessibilityName string?
    private var className string?
    private var style Style?
    private var dividerStyle Style?

    /// Creates an empty split pane.
    public init() { }

    /// Creates a split pane with two child panes, an initial value, and an optional change callback.
    public init(first Blob, second Blob, value float64 = 0.5, onChange Action[float64]? = nil) {
        this.first = first
        this.second = second
        this.value = value
        this.onChange = onChange
    }

    /// Gets or initializes the reconciliation key for the mounted split pane cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets or initializes the element handle bound to the split pane root.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets or initializes the first pane content.
    public prop First Blob? {
        get -> first;
        init -> first = value
    }
    /// Gets or initializes the second pane content.
    public prop Second Blob? {
        get -> second;
        init -> second = value
    }
    /// Gets or initializes the controlled first-pane size in the selected Unit.
    public prop Value float64 {
        get -> value;
        init -> this.value = value
    }
    /// Gets or initializes the unit used for Value, Step, and callbacks.
    public prop Unit SplitUnit {
        get -> unit;
        init -> unit = value
    }
    /// Gets or initializes the split layout axis. Nil uses Horizontal.
    public prop Orientation AccessibilityOrientation? {
        get -> orientation;
        init -> orientation = value
    }
    /// Gets or initializes the minimum size of the first pane in logical pixels.
    public prop MinimumFirst float64 {
        get -> minimumFirst;
        init -> minimumFirst = value
    }
    /// Gets or initializes the minimum size of the second pane in logical pixels.
    public prop MinimumSecond float64 {
        get -> minimumSecond;
        init -> minimumSecond = value
    }
    /// Gets or initializes the keyboard and accessibility step in Value units. Nil uses 0.02 or 8 pixels.
    public prop Step float64? {
        get -> step;
        init -> step = value
    }
    /// Gets or initializes whether resizing is disabled.
    public prop Disabled bool {
        get -> disabled;
        init -> disabled = value
    }
    /// Gets or initializes the callback invoked whenever pointer, keyboard, or accessibility input changes the split.
    public prop OnChange Action[float64]? {
        get -> onChange;
        init -> onChange = value
    }
    /// Gets or initializes the callback invoked when pointer release, keyboard, or accessibility input commits a split.
    public prop OnCommit Action[float64]? {
        get -> onCommit;
        init -> onCommit = value
    }
    /// Gets or initializes the accessible separator name. Nil uses "Resize panes".
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets or initializes additional theme class names applied to the root container.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets or initializes the style override applied through Element.Style on the root container.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }
    /// Gets or initializes the style override applied through Element.Style on the divider container.
    public prop DividerStyle Style? {
        get -> dividerStyle;
        init -> dividerStyle = value
    }

    /// Mounts a stateful split pane cell for these props.
    public func Build() Blob -> Cell.Mount[SplitPane, SplitPaneCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget SplitPane) Blob -> widget.Build()
}

internal class SplitPaneCell : Cell[SplitPane], IDisposable {
    private let internalRootHandle ElementHandle = ElementHandle()
    private let dividerHandle ElementHandle = ElementHandle()
    private var subscribedRoot ElementHandle?
    private var available float64
    private var stepVal float64 = 0.02
    private var minBound float64
    private var maxBound float64 = 1.0
    private var lastEmitted float64
    private var pointerId int64 = -1L
    private var dragOrigin float64
    private var dragOriginPixels float64
    private var horizontal bool = true
    private var rightToLeft bool
    private var disposed bool

    public init() { }

    protected override func Unmounting() {
        Dispose()
    }

    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        pointerId = -1L
        if let previous = subscribedRoot {
            previous.MetricsChanged -= handleMetrics
            subscribedRoot = nil
        }
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let props = Props
        rightToLeft = tokens.RightToLeft

        if !Double.IsFinite(props.Value) {
            throw ArgumentOutOfRangeException("Value")
        }
        if !Double.IsFinite(props.MinimumFirst) || props.MinimumFirst < 0.0 {
            throw ArgumentOutOfRangeException("MinimumFirst")
        }
        if !Double.IsFinite(props.MinimumSecond) || props.MinimumSecond < 0.0 {
            throw ArgumentOutOfRangeException("MinimumSecond")
        }
        stepVal = props.Step ?? (props.Unit == SplitUnit.Ratio ? 0.02 : tokens.Spacing * 2.0)
        if !Double.IsFinite(stepVal) || stepVal <= 0.0 {
            throw ArgumentOutOfRangeException("Step")
        }

        if props.Disabled {
            pointerId = -1L
        }

        horizontal = (props.Orientation ?? AccessibilityOrientation.Horizontal) != AccessibilityOrientation.Vertical
        let rootHandle = props.Handle ?? internalRootHandle
        syncRootSubscription(rootHandle)

        let box = rootHandle.ContentBox
        let extent = horizontal ? box.Width : box.Height
        available = Math.Max(0.0, extent - 1.0)

        let lowerPx = lowerBoundPixels(props)
        let upperPx = upperBoundPixels(props, lowerPx)
        let clampedValue = clampValue(props.Value, props)
        lastEmitted = clampedValue

        if props.Unit == SplitUnit.Ratio {
            if available > 0.0 {
                minBound = lowerPx / available
                maxBound = upperPx / available
            } else {
                minBound = 0.0
                maxBound = 1.0
            }
        } else {
            if available > 0.0 {
                minBound = lowerPx
                maxBound = upperPx
            } else {
                minBound = props.MinimumFirst
                maxBound = Math.Max(props.MinimumFirst, clampedValue)
            }
        }

        let firstSize = if available > 0.0 {
            Length.Px(clampPixels(props.Unit == SplitUnit.Ratio ? props.Value * available : props.Value, props))
        } else if props.Unit == SplitUnit.Ratio {
            Length.Percent(clampedValue * 100.0)
        } else {
            Length.Px(clampedValue)
        }

        let firstPane = Container{
            Key: "first",
            MinWidth: 0.0,
            MinHeight: 0.0,
            FlexShrink: 0.0,
            Overflow: Overflow.Hidden,
        }
        if horizontal {
            firstPane.Width = firstSize
        } else {
            firstPane.Height = firstSize
        }
        if let firstContent = props.First {
            firstPane.Add(firstContent)
        }

        let actions = props.Disabled
        ? []AccessibilityAction{}
        : []AccessibilityAction{
            AccessibilityAction.Increment,
            AccessibilityAction.Decrement,
            AccessibilityAction.SetValue,
        }
        let onAction((AccessibilityActionRequest) -> bool)? = if props.Disabled {
            nil
        } else {
            (req AccessibilityActionRequest) -> accessibleAction(req)
        }

        let line = Container{
            Width: horizontal ? Length.Px(1.0) : Length.Percent(100.0),
            Height: horizontal ? Length.Percent(100.0) : Length.Px(1.0),
            BackgroundColor: tokens.Border,
            HitTestSelf: false,
        }

        let divider = Container{
            Key: "divider",
            Handle: dividerHandle,
            ZIndex: 1,
            DefaultStyle: tokens.SplitDividerDefault(horizontal),
            Style: props.DividerStyle,
            Disabled: props.Disabled,
            Focusable: !props.Disabled,
            Cursor: props.Disabled ? Cursor.Default : (horizontal ? Cursor.ResizeHorizontal : Cursor.ResizeVertical),
            OnPointerDown: (e PointerEvent) -> handlePointerDown(e),
            OnPointerMove: (e PointerEvent) -> handlePointerMove(e),
            OnPointerUp: (e PointerEvent) -> handlePointerUp(e),
            OnPointerCancel: (e PointerEvent) -> handlePointerCancel(e),
            OnKeyDown: (e KeyEvent) -> handleKeyDown(e),
            Accessibility: Accessibility{
                Role: AccessibilityRole.Separator,
                Name: props.AccessibilityName ?? "Resize panes",
                Orientation: horizontal ? AccessibilityOrientation.Vertical : AccessibilityOrientation.Horizontal,
                Range: AccessibilityValue{
                    Minimum: minBound,
                    Maximum: maxBound,
                    Now: clampedValue,
                    Text: clampedValue.ToString("0.##", CultureInfo.InvariantCulture),
                },
                Actions: actions,
                OnAction: onAction,
            },
            line,
        }

        let secondPane = Container{
            Key: "second",
            FlexGrow: 1.0,
            FlexBasis: 0.0,
            MinWidth: 0.0,
            MinHeight: 0.0,
            Overflow: Overflow.Hidden,
        }
        if let secondContent = props.Second {
            secondPane.Add(secondContent)
        }

        return Container{
            Handle: rootHandle,
            DefaultStyle: Style{
                FlexDirection: horizontal ? FlexDirection.Row : FlexDirection.Column,
                Width: Length.Percent(100.0),
                Height: Length.Percent(100.0),
                MinWidth: 0.0,
                MinHeight: 0.0,
            },
            Class: props.Class,
            Style: props.Style,
            firstPane,
            divider,
            secondPane,
        }
    }

    private func syncRootSubscription(target ElementHandle) {
        if disposed || Object.ReferenceEquals(subscribedRoot, target) {
            return
        }
        if let previous = subscribedRoot {
            previous.MetricsChanged -= handleMetrics
        }
        subscribedRoot = target
        target.MetricsChanged += handleMetrics
    }

    private func handleMetrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted {
            return
        }
        let extent = horizontal ? metrics.ContentBox.Width : metrics.ContentBox.Height
        let next = Math.Max(0.0, extent - 1.0)
        if Math.Abs(next - available) > 0.01 {
            available = next
            Rebuild()
        }
    }

    private func lowerBoundPixels(props SplitPane) float64 {
        let total = props.MinimumFirst + props.MinimumSecond
        let factor = total > available && total > 0.0 ? available / total : 1.0
        return props.MinimumFirst * factor
    }

    private func upperBoundPixels(props SplitPane, lower float64) float64 {
        let total = props.MinimumFirst + props.MinimumSecond
        let factor = total > available && total > 0.0 ? available / total : 1.0
        return Math.Max(lower, available - props.MinimumSecond * factor)
    }

    private func clampPixels(pixels float64, props SplitPane) float64 {
        let lower = lowerBoundPixels(props)
        let upper = upperBoundPixels(props, lower)
        return Math.Clamp(pixels, lower, upper)
    }

    private func clampValue(val float64, props SplitPane) float64 {
        if available <= 0.0 {
            if props.Unit == SplitUnit.Ratio {
                return Math.Clamp(val, 0.0, 1.0)
            }
            return Math.Max(props.MinimumFirst, val)
        }
        let pixels = props.Unit == SplitUnit.Ratio ? val * available : val
        let clamped = clampPixels(pixels, props)
        return props.Unit == SplitUnit.Ratio ? clamped / available : clamped
    }

    private func coordinate(e PointerEvent) float64 ->
    !horizontal ? e.WindowPosition.Y : (rightToLeft ? -e.WindowPosition.X : e.WindowPosition.X)

    private func emitValue(next float64) {
        let clamped = clampValue(next, Props)
        if clamped == lastEmitted {
            return
        }
        lastEmitted = clamped
        Dispatch(Props.OnChange, clamped)
    }

    private func emitPixels(pixels float64) {
        let clamped = clampPixels(pixels, Props)
        let next = Props.Unit == SplitUnit.Ratio ? (available > 0.0 ? clamped / available : 0.0) : clamped
        if next == lastEmitted {
            return
        }
        lastEmitted = next
        Dispatch(Props.OnChange, next)
    }

    private func handlePointerDown(e PointerEvent) {
        SkipRebuild()
        if Props.Disabled || pointerId != -1L || e.Button != PointerButton.Primary {
            return
        }
        pointerId = e.PointerId
        dragOrigin = coordinate(e)
        dragOriginPixels = clampPixels(Props.Unit == SplitUnit.Ratio ? available * Props.Value : Props.Value, Props)
        e.Capture()
        e.PreventDefault()
        let _ = dividerHandle.Focus()
    }

    private func handlePointerMove(e PointerEvent) {
        if Props.Disabled || pointerId != e.PointerId {
            return
        }
        emitPixels(dragOriginPixels + coordinate(e) - dragOrigin)
    }

    private func handlePointerUp(e PointerEvent) {
        SkipRebuild()
        if pointerId != e.PointerId {
            return
        }
        e.ReleaseCapture()
        pointerId = -1L
        Dispatch(Props.OnCommit, lastEmitted)
    }

    private func handlePointerCancel(e PointerEvent) {
        SkipRebuild()
        if pointerId != e.PointerId {
            return
        }
        e.ReleaseCapture()
        pointerId = -1L
    }

    private func handleKeyDown(e KeyEvent) bool {
        if Props.Disabled || e.Modifiers.HasCtrl || e.Modifiers.HasAlt || e.Modifiers.HasSuper {
            return false
        }
        let decrease = e.Key == (horizontal ? (rightToLeft ? Key.Right : Key.Left) : Key.Up)
        let increase = e.Key == (horizontal ? (rightToLeft ? Key.Left : Key.Right) : Key.Down)
        var target = lastEmitted
        if e.Key == Key.Home {
            target = minBound
        } else if e.Key == Key.End {
            target = maxBound
        } else if decrease {
            target = lastEmitted - stepVal
        } else if increase {
            target = lastEmitted + stepVal
        } else {
            return false
        }
        e.PreventDefault()
        e.StopPropagation()
        emitValue(target)
        Dispatch(Props.OnCommit, lastEmitted)
        return true
    }

    private func accessibleAction(req AccessibilityActionRequest) bool {
        if Props.Disabled {
            return false
        }
        var target = lastEmitted
        if req.Action == AccessibilityAction.Increment {
            target += stepVal
        } else if req.Action == AccessibilityAction.Decrement {
            target -= stepVal
        } else if req.Action == AccessibilityAction.SetValue {
            var parsed = 0.0
            let ok = Double.TryParse(req.Value, NumberStyles.Float, CultureInfo.InvariantCulture, out parsed)
            || Double.TryParse(req.Value, NumberStyles.Float, CultureInfo.CurrentCulture, out parsed)
            if !ok || !Double.IsFinite(parsed) {
                return false
            }
            target = parsed
        } else {
            return false
        }
        emitValue(target)
        Dispatch(Props.OnCommit, lastEmitted)
        return true
    }
}

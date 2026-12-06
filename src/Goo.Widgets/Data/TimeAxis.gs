package Goo.Widgets.Data

import Goo
import Goo.Widgets
import System
import System.Collections.Generic
import System.Globalization

/// An identified interval on a TimeAxis. Times are compared as absolute instants.
/// Configure callbacks edit only the supplied fresh element. Create callbacks return a fresh element or the supplied default.
/// Changing a widget-owned scalar throws. Set its input value instead.
/// Root configuration targets the returned outermost layout element.
public data struct TimeAxisEvent {
    /// Required unique identity.
    var Id string?
    /// Required accessible and visible label.
    var Label string?
    /// Inclusive start instant.
    var Start DateTimeOffset
    /// Exclusive end instant. Equal endpoints represent a point event.
    var End DateTimeOffset
}

/// A resolved tick for custom ruler rendering.
public data struct TimeAxisTick {
    /// Tick instant, beginning at the range start.
    var Time DateTimeOffset
    /// Logical horizontal position within the canvas.
    var X float64
    /// Formatted visible label.
    var Label string?
}

/// Measured placement passed to event factories; duration and minimum visual width both participate in lane collision.
public data struct TimeAxisPlacement {
    /// Original host event.
    var Event TimeAxisEvent
    /// Zero-based collision lane.
    var Lane int32
    /// Clipped horizontal position in the canvas.
    var X float64
    /// Clipped visual width, including the minimum point-event width.
    var Width float64
}

/// A viewport snapshot delivered after initial placement.
public data struct TimeAxisViewport {
    /// First visible instant.
    var Start DateTimeOffset
    /// Last visible instant, capped to the range end.
    var End DateTimeOffset
    /// Horizontal logical scroll offset.
    var Offset float64
}

/// How an initial or explicit reveal target is placed in the viewport.
public enum TimeAxisAlignment {
    /// Centers the requested time in the viewport.
    Center;
    /// Places the requested time at the viewport start.
    Start;
    /// Scrolls only as far as needed to reveal the requested time.
    Nearest
}

/// Controlled data, scale, factories, and viewport requests for a horizontal timeline.
public data struct TimeAxisInput {
    /// Inclusive visible range start.
    var Start DateTimeOffset
    /// Exclusive range end; must be later than Start.
    var End DateTimeOffset
    /// Tick interval. Nil resolves to one hour; ranges may contain at most 4096 ticks.
    var TickInterval TimeSpan?
    /// Formats ruler ticks. Nil uses HH:mm in the current culture and the range-start offset.
    /// Hosts must not change state in this callback.
    var FormatTick Func[DateTimeOffset, string]?
    /// Logical pixels per hour. Nil resolves to 120.
    var PixelsPerHour float64?
    /// Unique identified intervals; events outside the range are omitted.
    var Events[]?TimeAxisEvent
    /// Controlled selected identity.
    var SelectedId string?
    /// Optional event activation callback.
    var OnSelect Action[string]?
    /// Optional action for collapsed events, in chronological order.
    var OnOverflow Action[[]TimeAxisEvent]?
    /// Maximum visible collision lanes. Nil resolves to four; must be from one to 1024.
    var MaximumLanes int32?
    /// Event row height. Nil uses the theme's control height.
    var LaneHeight float64?
    /// Gap between event rows. Nil uses the theme's gap.
    var LaneGap float64?
    /// Minimum event visual width, included in collision handling. Nil resolves to 6. Event padding and borders can raise this minimum.
    var MinimumEventWidth float64?
    /// Optional current-time marker. The host updates this value; the widget owns no timer.
    var CurrentTime DateTimeOffset?
    /// Marker label. Nil resolves to Now.
    var MarkerLabel string?
    /// Marker fill. Nil uses the nearest theme.
    var MarkerColor Color?
    /// Center this instant once after mounting, unless InitialEventId is supplied.
    var InitialTime DateTimeOffset?
    /// Center this event on the first layout. Unknown IDs are ignored; takes precedence over InitialTime.
    var InitialEventId string?
    /// Initial placement. Defaults to Center. Later scroll offsets remain under user/host control.
    var InitialAlignment TimeAxisAlignment
    /// Reports subsequent scroll/viewport changes on the UI thread, including handle scrolling. Hosts displaying the result should Rebuild.
    var OnViewportChange Action[TimeAxisViewport]?
    /// Root width. Nil resolves to 100%.
    var Width Length?
    /// Root height. Nil fits the ruler, lanes, and overflow row.
    var Height Length?
    /// Accessible group name. Nil resolves to Timeline.
    var AccessibilityName string?
    /// Configures the fresh tick before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Description, Accessibility.Name, Accessibility.Role, Accessibility.Selected, Focusable, Key, KeyBindings (required entries), OnClick.
    var ConfigureTick Action[TimeAxisInput, TimeAxisTick, Container]?
    /// Configures the fresh marker before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Hidden, HitTestSelf, Key.
    var ConfigureMarker Action[TimeAxisInput, Container]?
    /// Configures the fresh event before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Description, Accessibility.Name, Accessibility.Role, Accessibility.Selected, Focusable, Key, KeyBindings (required entries), OnClick.
    var ConfigureEvent Action[TimeAxisInput, TimeAxisPlacement, Button]?
    /// Configures the fresh overflow before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Description, Accessibility.Name, Accessibility.Role, Focusable, Key, KeyBindings (required entries), OnClick.
    var ConfigureOverflow Action[TimeAxisInput, []TimeAxisEvent, Button]?
    /// Configures the fresh root before required behavior is applied.
    /// Edit only the supplied element. Use content slots for custom child trees.
    /// Widget-owned fields: Accessibility.Name, Accessibility.Role, Handle, OnKeyDown.
    var ConfigureRoot Action[TimeAxisInput, Container]?
}

/// A mounted horizontal time axis with deterministic collision lanes and initial viewport placement.
public open class TimeAxis : Cell[TimeAxisInput], IDisposable {
    private let viewport ElementHandle = ElementHandle()
    private var input TimeAxisInput
    private var events[]TimeAxisEvent = []TimeAxisEvent{}
    private var canvasWidth float64
    private var initialDone bool
    private var lastOffset float64
    private var lastWidth float64
    private var disposed bool

    /// Subscribes to stable viewport metrics for this mounted instance.
    public init() {
        viewport.MetricsChanged += Metrics
    }

    /// Releases the viewport subscription. Idempotent; caller-supplied data remains host-owned.
    public func Dispose() {
        if disposed {
            return
        }
        disposed = true
        viewport.MetricsChanged -= Metrics
    }

    protected override func Build(value TimeAxisInput) Blob {
        let theme = WidgetTheme.Read()
        input = value with{
            TickInterval = value.TickInterval ?? TimeSpan.FromHours(1),
            PixelsPerHour = value.PixelsPerHour ?? 120.0,
            MaximumLanes = value.MaximumLanes ?? 4,
            LaneHeight = value.LaneHeight ?? theme.ControlHeight,
            LaneGap = value.LaneGap ?? theme.ControlGap,
            MinimumEventWidth = value.MinimumEventWidth ?? 6.0,
            MarkerLabel = value.MarkerLabel ?? theme.Text("Now"),
            MarkerColor = value.MarkerColor ?? theme.DangerColor,
            Width = value.Width ?? Percent(100),
            AccessibilityName = value.AccessibilityName ?? theme.Text("Timeline")
        }
        let duration = input.End - input.Start
        if duration.Ticks <= 0 || input.TickInterval!!.Ticks <= 0 {
            throw ArgumentOutOfRangeException("TimeAxis range/tick interval")
        }
        if duration.Ticks / input.TickInterval!!.Ticks >= 4096L {
            throw ArgumentOutOfRangeException("TimeAxis has more than 4096 ticks")
        }
        let scale = input.PixelsPerHour!!
        let height = input.LaneHeight!!
        let gap = input.LaneGap!!
        let minimum = input.MinimumEventWidth!!
        canvasWidth = duration.TotalHours * scale
        if !Double.IsFinite(scale) || scale <= 0.0 || !Double.IsFinite(canvasWidth) ||
            canvasWidth > 1e9 ||
            canvasWidth < .01
        || !Double.IsFinite(height) || height <= 0.0 || !Double.IsFinite(gap) || gap < 0.0 || !Double.IsFinite(
            minimum
        ) ||
            minimum <= 0.0
        || input.MaximumLanes!!< 1 || input.MaximumLanes!!> 1024 {
            throw ArgumentOutOfRangeException("TimeAxis scale/lanes")
        }
        events = input.Events ?? []TimeAxisEvent{}
        let ids = HashSet[string](StringComparer.Ordinal)
        let visible = List[TimeAxisEvent]()
        for item in events {
            if String.IsNullOrEmpty(item.Id) || !ids.Add(item.Id!!) || String.IsNullOrWhiteSpace(item.Label) {
                throw ArgumentException("TimeAxis events require unique IDs and labels.")
            }
            if item.End < item.Start {
                throw ArgumentOutOfRangeException("TimeAxis event interval")
            }
            if item.Start < input.End &&
                (item.End > input.Start || (item.Start == item.End && item.Start == input.Start)) {
                visible.Add(item)
            }
        }
        visible.Sort(
            (a TimeAxisEvent, b TimeAxisEvent) -> a.Start == b.Start ? StringComparer.Ordinal.Compare(a.Id, b.Id): a
                .Start
                .CompareTo(b.Start)
        )
        let ends = List[float64]()
        let placements = List[TimeAxisPlacement]()
        let overflow = List[TimeAxisEvent]()
        for item in visible {
            let left = Math.Max(0, X(item.Start))
            let border = item.Id == input.SelectedId || theme.HighContrast ? theme.BorderWidth: 0.0
            let visualMinimum = Math.Max(minimum, 2.0 * (theme.ControlPadding + border))
            let right = Math.Min(canvasWidth, Math.Max(left + visualMinimum, X(item.End)))
            var lane int32
            while lane < ends.Count && ends[lane] > left {
                lane++
            }
            if lane >= input.MaximumLanes!! {
                overflow.Add(item)
                continue
            }
            if lane == ends.Count {
                ends.Add(right)
            } else {
                ends[lane] = right
            }
            placements.Add(TimeAxisPlacement{Event: item, Lane: lane, X: left, Width: right - left})
        }
        let canvasHeight = 30.0 + float64(Math.Max(1, ends.Count) + (overflow.Count > 0 ? 1: 0)) * (height + gap)
        let canvas = Container{
            Width: canvasWidth,
            Height: canvasHeight,
            FlexShrink: 0,
            Position: PositionType.Relative,
            Overflow: Overflow.Hidden
        }
        let tickCount = int32(duration.Ticks / input.TickInterval!!.Ticks) + 1
        for index in 0 ... tickCount {
            let time = input.Start.AddTicks(int64(index) * input.TickInterval!!.Ticks)
            let tick = TimeAxisTick{
                Time: time,
                X: X(time),
                Label: input.FormatTick == nil ? time.ToString("HH:mm", theme.Locale): input.FormatTick!!(
                    time
                )
            }
            var blob = Container{
                Width: 1,
                Height: canvasHeight,
                BackgroundColor: theme.BorderColor,
                HitTestSelf: false,
                Text{
                    Content: tick.Label!!,
                    Position: PositionType.Absolute,
                    Left: 5,
                    Top: 3,
                    FontFamily: theme.FontFamily,
                    FontSize: theme.CaptionFontSize,
                    FontWeight: theme.CaptionFontWeight,
                    Color: theme.MutedTextColor,
                    TextWrap: TextWrap.NoWrap
                }
            }
            if let configure = input.ConfigureTick {
                let originalAccessibilityDescription = (blob.Accessibility?.Description ?? "")
                let originalAccessibilityName = (blob.Accessibility?.Name ?? "")
                let originalAccessibilityRole = (blob.Accessibility?.Role ?? AccessibilityRole(0))
                let originalAccessibilitySelected = blob.Accessibility?.Selected
                let originalFocusable = blob.Focusable
                let originalKey = blob.Key
                let originalOnClick = blob.OnClick
                configure.Invoke(input, tick, blob)
                if (blob.Accessibility?.Description ?? "") != originalAccessibilityDescription {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Description; configure TimeAxisInput instead of changing it in ConfigureTick")
                }
                if (blob.Accessibility?.Name ?? "") != originalAccessibilityName {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Name; set TimeAxisInput.AccessibilityName instead of changing it in ConfigureTick")
                }
                if (blob.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Role; configure TimeAxisInput instead of changing it in ConfigureTick")
                }
                if blob.Accessibility?.Selected != originalAccessibilitySelected {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Selected; configure TimeAxisInput instead of changing it in ConfigureTick")
                }
                if blob.Focusable != originalFocusable {
                    throw InvalidOperationException("TimeAxis owns Focusable; configure TimeAxisInput instead of changing it in ConfigureTick")
                }
                if blob.Key != originalKey {
                    throw InvalidOperationException("TimeAxis owns Key; configure TimeAxisInput instead of changing it in ConfigureTick")
                }
                if blob.OnClick != originalOnClick {
                    throw InvalidOperationException("TimeAxis owns OnClick; configure TimeAxisInput instead of changing it in ConfigureTick")
                }
            }
            blob.Key = "tick:" + index.ToString()
            blob.Position = PositionType.Absolute
            blob.Left = tick.X
            blob.Top = 0
            canvas.Children.Add(blob)
        }
        for placement in placements {
            let item = placement.Event
            let selected = item.Id == input.SelectedId
            var blob = Button{
                Padding: Edges{Right: theme.ControlPadding, Left: theme.ControlPadding},
                BackgroundColor: selected ? theme.AccentColor: theme.PressedColor,
                BorderRadius: theme.ControlRadius!!,
                BorderWidth: selected || theme.HighContrast ? theme.BorderWidth: 0.0,
                BorderColor: theme.AccentColor,
                Color: selected ? theme.OnAccentColor: theme.TextColor,
                HoverStyle: selected ? Style{BackgroundColor: theme.AccentHoverColor}: nil,
                ActiveStyle: selected ? Style{BackgroundColor: theme.AccentPressedColor}: nil,
                TransitionMs: theme.TransitionMs,
                TransitionEasing: Easing.EaseOut,
                TransitionProperties: theme.InteractionTransitions,
                FocusStyle: Style{BasedOn: theme.FocusStyle, OutlineOffset: -theme.FocusRingWidth},
                Overflow: Overflow.Hidden,
                JustifyContent: JustifyContent.Center,
                Text{
                    Content: item.Label!!,
                    FontFamily: theme.FontFamily,
                    FontSize: theme.CaptionFontSize,
                    FontWeight: theme.CaptionFontWeight,
                    TextWrap: TextWrap.NoWrap,
                }
            }
            if placement.Width < 40.0 {
                blob.Children.Clear()
            }
            if let configure = input.ConfigureEvent {
                let originalAccessibilityDescription = (blob.Accessibility?.Description ?? "")
                let originalAccessibilityName = (blob.Accessibility?.Name ?? "")
                let originalAccessibilityRole = (blob.Accessibility?.Role ?? AccessibilityRole(0))
                let originalAccessibilitySelected = blob.Accessibility?.Selected
                let originalFocusable = blob.Focusable
                let originalKey = blob.Key
                let originalOnClick = blob.OnClick
                configure.Invoke(input, placement, blob)
                if (blob.Accessibility?.Description ?? "") != originalAccessibilityDescription {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Description; configure TimeAxisInput instead of changing it in ConfigureEvent")
                }
                if (blob.Accessibility?.Name ?? "") != originalAccessibilityName {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Name; set TimeAxisInput.AccessibilityName instead of changing it in ConfigureEvent")
                }
                if (blob.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Role; configure TimeAxisInput instead of changing it in ConfigureEvent")
                }
                if blob.Accessibility?.Selected != originalAccessibilitySelected {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Selected; configure TimeAxisInput instead of changing it in ConfigureEvent")
                }
                if blob.Focusable != originalFocusable {
                    throw InvalidOperationException("TimeAxis owns Focusable; configure TimeAxisInput instead of changing it in ConfigureEvent")
                }
                if blob.Key != originalKey {
                    throw InvalidOperationException("TimeAxis owns Key; configure TimeAxisInput instead of changing it in ConfigureEvent")
                }
                if blob.OnClick != originalOnClick {
                    throw InvalidOperationException("TimeAxis owns OnClick; configure TimeAxisInput instead of changing it in ConfigureEvent")
                }
            }
            theme.ApplyInteraction(blob, InteractionFamily.Button, selected)
            blob.Key = "event:" + item.Id!!
            Place(blob, placement.X, 30.0 + float64(placement.Lane) * (height + gap), placement.Width, height)
            blob.Focusable = input.OnSelect != nil
            blob.OnClick = input.OnSelect == nil ? nil: () -> InvokeInputCallback(input.OnSelect, item.Id!!)
            WidgetKeyBindings.BindActivation(blob)
            let blobAccessibility = if let configured = blob.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            blobAccessibility.Role = AccessibilityRole.Button
            blobAccessibility.Name = EventName(item, theme.Locale)
            blobAccessibility.Selected = selected
            blob.Accessibility = blobAccessibility
            canvas.Children.Add(blob)
        }
        if overflow.Count > 0 {
            let hidden = overflow.ToArray()
            let left = Math.Max(0, X(hidden[0].Start))
            var right = Math.Min(canvasWidth, left + 80.0)
            for item in hidden {
                right = Math.Min(canvasWidth, Math.Max(right, X(item.End)))
            }
            var blob = Button{
                Padding: Edges{Right: theme.ControlPadding, Left: theme.ControlPadding},
                BackgroundColor: theme.PanelColor,
                Color: theme.AccentColor,
                BorderRadius: theme.ControlRadius!!,
                TransitionMs: theme.TransitionMs,
                TransitionEasing: Easing.EaseOut,
                TransitionProperties: theme.InteractionTransitions,
                Overflow: Overflow.Hidden,
                Text{
                    Content: theme.Text("+{0} more", hidden.Length),
                    FontFamily: theme.FontFamily,
                    FontSize: theme.CaptionFontSize,
                    FontWeight: theme.CaptionFontWeight,
                    TextWrap: TextWrap.NoWrap,
                }
            }
            if let configure = input.ConfigureOverflow {
                let originalAccessibilityDescription = (blob.Accessibility?.Description ?? "")
                let originalAccessibilityName = (blob.Accessibility?.Name ?? "")
                let originalAccessibilityRole = (blob.Accessibility?.Role ?? AccessibilityRole(0))
                let originalFocusable = blob.Focusable
                let originalKey = blob.Key
                let originalOnClick = blob.OnClick
                configure.Invoke(input, hidden, blob)
                if (blob.Accessibility?.Description ?? "") != originalAccessibilityDescription {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Description; configure TimeAxisInput instead of changing it in ConfigureOverflow")
                }
                if (blob.Accessibility?.Name ?? "") != originalAccessibilityName {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Name; set TimeAxisInput.AccessibilityName instead of changing it in ConfigureOverflow")
                }
                if (blob.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                    throw InvalidOperationException("TimeAxis owns Accessibility.Role; configure TimeAxisInput instead of changing it in ConfigureOverflow")
                }
                if blob.Focusable != originalFocusable {
                    throw InvalidOperationException("TimeAxis owns Focusable; configure TimeAxisInput instead of changing it in ConfigureOverflow")
                }
                if blob.Key != originalKey {
                    throw InvalidOperationException("TimeAxis owns Key; configure TimeAxisInput instead of changing it in ConfigureOverflow")
                }
                if blob.OnClick != originalOnClick {
                    throw InvalidOperationException("TimeAxis owns OnClick; configure TimeAxisInput instead of changing it in ConfigureOverflow")
                }
            }
            theme.ApplyInteraction(blob, InteractionFamily.Button)
            blob.Key = "overflow"
            Place(blob, left, 30.0 + float64(ends.Count) * (height + gap), right - left, height)
            blob.Focusable = input.OnOverflow != nil
            blob.OnClick = input.OnOverflow == nil ? nil: () -> InvokeInputCallback(input.OnOverflow, hidden)
            WidgetKeyBindings.BindActivation(blob)
            let names = List[string]()
            for item in hidden {
                names.Add(EventName(item, theme.Locale))
            }
            let blobAccessibility = if let configured = blob.Accessibility { Accessibility{...configured} } else { Accessibility{} }
            blobAccessibility.Role = AccessibilityRole.Button
            blobAccessibility.Name = theme.Text("{0} overlapping events", hidden.Length)
            blobAccessibility.Description = String.Join("; ", names)
            blob.Accessibility = blobAccessibility
            canvas.Children.Add(blob)
        }
        if let time = input.CurrentTime {
            if time >= input.Start && time < input.End {
                var marker = Container{
                    Width: 2,
                    Height: canvasHeight,
                    BackgroundColor: input.MarkerColor!!,
                    HitTestSelf: false,
                    Text{
                        Content: input.MarkerLabel!!,
                        Position: PositionType.Absolute,
                        Left: 5,
                        Top: 16,
                        FontFamily: theme.FontFamily,
                        FontSize: theme.CaptionFontSize,
                        FontWeight: theme.CaptionFontWeight,
                        Color: input.MarkerColor!!,
                        TextWrap: TextWrap.NoWrap
                    }
                }
                if let configure = input.ConfigureMarker {
                    let originalAccessibilityHidden = (marker.Accessibility?.Hidden ?? false)
                    let originalHitTestSelf = marker.HitTestSelf
                    let originalKey = marker.Key
                    configure.Invoke(input, marker)
                    if (marker.Accessibility?.Hidden ?? false) != originalAccessibilityHidden {
                        throw InvalidOperationException("TimeAxis owns Accessibility.Hidden; configure TimeAxisInput instead of changing it in ConfigureMarker")
                    }
                    if marker.HitTestSelf != originalHitTestSelf {
                        throw InvalidOperationException("TimeAxis owns HitTestSelf; configure TimeAxisInput instead of changing it in ConfigureMarker")
                    }
                    if marker.Key != originalKey {
                        throw InvalidOperationException("TimeAxis owns Key; configure TimeAxisInput instead of changing it in ConfigureMarker")
                    }
                }
                marker.Key = "marker"
                marker.Position = PositionType.Absolute
                marker.Left = X(time)
                marker.Top = 0
                marker.HitTestSelf = false
                let markerAccessibility = if let configured = marker.Accessibility { Accessibility{...configured} } else { Accessibility{} }
                markerAccessibility.Hidden = true
                marker.Accessibility = markerAccessibility
                canvas.Children.Add(marker)
            }
        }
        let naturalHeight Length = canvasHeight + 8.0
        var root = Container{
            LineHeight: theme.LineHeight,
            Handle: viewport,
            Focusable: true,
            Width: input.Width!!,
            Height: input.Height ?? naturalHeight,
            MinWidth: 0,
            BackgroundColor: theme.CanvasColor,
            BorderRadius: theme.PanelRadius!!,
            FocusStyle: theme.FocusStyle,
            ScrollbarX: theme.Scrollbar,
        }
        root.Children.Clear()
        root.Children.Add(canvas)
        if let configure = input.ConfigureRoot {
            let originalAccessibilityName = (root.Accessibility?.Name ?? "")
            let originalAccessibilityRole = (root.Accessibility?.Role ?? AccessibilityRole(0))
            let originalHandle = root.Handle
            let originalOnKeyDown = root.OnKeyDown
            configure.Invoke(input, root)
            if (root.Accessibility?.Name ?? "") != originalAccessibilityName {
                throw InvalidOperationException("TimeAxis owns Accessibility.Name; set TimeAxisInput.AccessibilityName instead of changing it in ConfigureRoot")
            }
            if (root.Accessibility?.Role ?? AccessibilityRole(0)) != originalAccessibilityRole {
                throw InvalidOperationException("TimeAxis owns Accessibility.Role; configure TimeAxisInput instead of changing it in ConfigureRoot")
            }
            if root.Handle != originalHandle {
                throw InvalidOperationException("TimeAxis owns Handle; configure TimeAxisInput instead of changing it in ConfigureRoot")
            }
            if root.OnKeyDown != originalOnKeyDown {
                throw InvalidOperationException("TimeAxis owns OnKeyDown; configure TimeAxisInput instead of changing it in ConfigureRoot")
            }
        }
        root.Handle = viewport
        root.OverflowX = Overflow.Scroll
        root.OverflowY = Overflow.Hidden
        root.OnKeyDown = KeyDown
        let rootAccessibility = if let configured = root.Accessibility { Accessibility{...configured} } else { Accessibility{} }
        rootAccessibility.Role = AccessibilityRole.Group
        rootAccessibility.Name = input.AccessibilityName!!
        root.Accessibility = rootAccessibility
        return root
    }

    private func Place(blob Blob, x float64, y float64, width float64, height float64) {
        blob.Position = PositionType.Absolute
        blob.Left = x
        blob.Top = y
        blob.Width = width
        blob.Height = height
        blob.MinWidth = 0
        blob.FlexShrink = 0
    }

    private func X(time DateTimeOffset) float64 -> (time - input.Start).TotalHours * input.PixelsPerHour!!

    private func EventName(item TimeAxisEvent, culture CultureInfo) string ->
        item.Label + ", " + item.Start.ToString("g", culture) + " – " + item.End.ToString("g", culture)

    private func At(x float64) DateTimeOffset {
        let ticks = (input.End - input.Start).Ticks
        return input.Start.AddTicks(
            Math.Clamp(int64(Math.Clamp(x / canvasWidth, 0.0, 1.0) * float64(ticks)), 0L, ticks)
        )
    }

    private func ApplyInitial(width float64, scrollRange float64) bool {
        if width <= 0.0 || initialDone {
            return false
        }
        let eventId = input.InitialEventId
        var target = input.InitialTime
        var targetEnd = target
        if !String.IsNullOrEmpty(eventId) {
            target = nil
            for item in events {
                if item.Id == eventId {
                    target = item.Start
                    targetEnd = item.End
                    break
                }
            }
        }
        if let time = target {
            let left = Math.Clamp(X(time), 0.0, canvasWidth)
            let right = Math.Clamp(X(targetEnd ?? time), left, canvasWidth)
            let alignment = input.InitialAlignment
            var offset = left
            if alignment == TimeAxisAlignment.Center {
                offset = (left + right - width) / 2.0
            } else if alignment == TimeAxisAlignment.Nearest {
                let current = viewport.ScrollOffset.X
                offset = left < current ? left: right > current + width ? right - width: current
            }
            lastOffset = Math.Clamp(offset, 0.0, scrollRange)
            viewport.JumpTo(lastOffset, 0)
        } else {
            lastOffset = viewport.ScrollOffset.X
        }
        lastWidth = width
        initialDone = true
        return true
    }

    private func Metrics(metrics ElementMetrics) {
        if disposed || !metrics.IsMounted {
            return
        }
        if ApplyInitial(metrics.ContentBox.Width, metrics.ScrollRange.X) {
            return
        }
        if Math.Abs(lastOffset - metrics.ScrollOffset.X) < .01 && Math.Abs(lastWidth - metrics.ContentBox.Width) < .01 {
            return
        }
        lastOffset = metrics.ScrollOffset.X
        lastWidth = metrics.ContentBox.Width
        input.OnViewportChange?.Invoke(
            TimeAxisViewport{Start: At(lastOffset), End: At(lastOffset + lastWidth), Offset: lastOffset}
        )
    }

    private func KeyDown(e KeyEvent) {
        let current = viewport.ScrollOffset.X
        var next = current
        if e.Key == Key.Left {
            next -= input.PixelsPerHour!!/ 4.0
        } else if e.Key == Key.Right {
            next += input.PixelsPerHour!!/ 4.0
        } else if e.Key == Key.Home {
            next = 0
        } else if e.Key == Key.End {
            next = viewport.ScrollRange.X
        } else {
            return
        }
        e.PreventDefault()
        viewport.JumpTo(Math.Clamp(next, 0.0, viewport.ScrollRange.X), 0)
    }
}

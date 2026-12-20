package Goo.Widgets

import Goo
import System

/// Selects placeholder geometry for a skeleton loader.
public enum SkeletonVariant {
    /// Shows a vertical stack of text lines with a shorter final line.
    Text;
    /// Shows a circular placeholder.
    Circle;
    /// Shows a rectangular placeholder.
    Rectangle
}

/// Displays loading placeholder shapes with an optional paint-only shimmer sweep.
public data struct Skeleton {
    private var key string?
    private var handle ElementHandle?
    private var variant SkeletonVariant
    private var lines int32?
    private var size float64?
    private var animated bool?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates a text skeleton placeholder with three lines.
    public init() { }

    /// Creates a skeleton placeholder with a geometry variant and optional text line count.
    public init(variant SkeletonVariant, lines int32? = nil) {
        this.variant = variant
        this.lines = lines
    }

    /// Gets the reconciliation key for the mounted skeleton cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the element handle bound to the root element.
    public prop Handle ElementHandle? {
        get -> handle;
        init -> handle = value
    }
    /// Gets the placeholder geometry variant.
    public prop Variant SkeletonVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets the positive text line count for the Text variant. Nil uses 3.
    public prop Lines int32? {
        get -> lines;
        init -> lines = value
    }
    /// Gets the circle diameter in logical pixels for the Circle variant. Nil uses the theme control height.
    public prop Size float64? {
        get -> size;
        init -> size = value
    }
    /// Gets whether the shimmer animation runs. Nil means true. Reduced motion always disables shimmer.
    public prop Animated bool? {
        get -> animated;
        init -> animated = value
    }
    /// Gets the accessible name. Nil hides the placeholder as decorative; a name exposes a busy status node.
    public prop AccessibilityName string? {
        get -> accessibilityName;
        init -> accessibilityName = value
    }
    /// Gets additional style classes applied to the root element.
    public prop Class string? {
        get -> className;
        init -> className = value
    }
    /// Gets an optional style override applied through Element.Style on the root element.
    public prop Style Style? {
        get -> style;
        init -> style = value
    }

    /// Mounts a stateful skeleton cell for these props.
    public func Build() Blob -> Cell.Mount[Skeleton, SkeletonCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Skeleton) Blob -> widget.Build()
}

internal class SkeletonCell : Cell[Skeleton] {
    private let sweep Anim[Point]
    private let internalHandle ElementHandle = ElementHandle()
    private var animated bool
    private var width float64
    private var period float64

    public init() {
        sweep = Animate(
            Point{},
            nil,
            MotionConverter[Point](1, readCoordinate, (coordinates[]float64) -> Point{X: coordinates[0]})
        )
        internalHandle.MetricsChanged += (metrics ElementMetrics) -> {
            if metrics.BorderBox.Width > 0.0 && width != metrics.BorderBox.Width {
                width = metrics.BorderBox.Width
                start()
            }
        }
    }

    private func readCoordinate(value Point, coordinates[]float64) {
        coordinates[0] = value.X
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let lines = Props.Lines ?? 3
        if Props.Variant == SkeletonVariant.Text && lines <= 0 {
            throw ArgumentOutOfRangeException("Lines")
        }

        let circle = Props.Variant == SkeletonVariant.Circle
        let text = Props.Variant == SkeletonVariant.Text
        let diameter = Props.Size ?? tokens.ControlHeight
        let enabled = Props.Animated != false && Host.Preferences.ReducedMotion != true
        let changed = animated != enabled || period != tokens.SpinnerPeriodMs
        animated = enabled
        period = tokens.SpinnerPeriodMs
        if changed || (animated && !sweep.IsRunning) {
            start()
        }

        let defaultWidth Length = circle ? diameter : tokens.ControlHeight * 6.0
        let defaultHeight Length = circle ? diameter : text ? Length.Auto : tokens.ControlHeight * 2.0
        let rootDefault = Style{
            Width: defaultWidth,
            Height: defaultHeight,
            MaxWidth: Length.Percent(100.0),
            Gap: tokens.ControlGap,
        }

        let accessibility = if let name = Props.AccessibilityName {
            Accessibility{Role: AccessibilityRole.Status, Name: name, Hidden: false, Busy: true,}
        } else {
            Accessibility{Role: AccessibilityRole.None, Hidden: true, Busy: true,}
        }

        let root = Column{
            Handle: Props.Handle,
            DefaultStyle: rootDefault,
            Class: Props.Class,
            Style: Props.Style,
            Focusable: false,
            TabStop: false,
            HitTestSelf: false,
            Accessibility: accessibility,
        }

        let gradient Gradient? = animated
        ? LinearGradient(90.0, Color.Transparent, Color.Transparent, tokens.Hover, Color.Transparent, Color.Transparent)
        : nil
        let count = text ? lines : 1

        for index in 0 ... count {
            let shape = Container{
                Position: PositionType.Relative,
                Overflow: Overflow.Hidden,
                FlexShrink: 0.0,
                Width: text && count > 1 && index == count - 1 ? Length.Percent(65.0) : Length.Percent(100.0),
                Height: text ? tokens.FontSize : Length.Percent(100.0),
                DefaultStyle: tokens.SkeletonDefault,
                HitTestSelf: false,
            }
            if circle {
                shape.BorderRadius = diameter / 2.0
            }
            if index == 0 {
                shape.Handle = internalHandle
            }
            if animated {
                shape.Add(
                    Container{
                        Position: PositionType.Absolute,
                        Left: Length.Percent(-50.0),
                        Top: 0.0,
                        Bottom: 0.0,
                        Width: Length.Percent(200.0),
                        BackgroundGradient: gradient!!,
                        Animated: AnimatedStyle{Translate: sweep},
                        HitTestSelf: false,
                    }
                )
            }
            root.Add(shape)
        }

        return root
    }

    private func start() {
        if !animated || width <= 0.0 {
            sweep.Snap(Point{})
            return
        }
        let distance = width
        let seconds = period / 1000.0
        sweep.To(Point{}, (from float64, to float64, velocity float64) -> SkeletonSweep(distance, seconds))
    }
}

internal class SkeletonSweep(Width float64, Period float64) : Simulation {
    public override prop IsInfinite bool {
        get -> true
    }

    public override func Position(elapsed TimeSpan) float64 {
        let t = elapsed.TotalSeconds
        return Width * (2.0 * (t / Period - Math.Floor(t / Period)) - 1.0)
    }

    public override func Velocity(elapsed TimeSpan) float64 -> 2.0 * Width / Period

    public override func Done(elapsed TimeSpan) bool -> false
}

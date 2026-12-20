package Goo.Widgets

import Goo
import System

/// Selects loading indicator geometry.
public enum SpinnerVariant {
    /// Animates a rotating ring of dots.
    Ring;
    /// Animates a horizontal sequence of dots.
    Dots;
    /// Animates a horizontal sequence of vertical bars.
    Bars
}

/// Displays an animated loading indicator that shows a static frame under reduced motion.
public data struct Spinner {
    private var key string?
    private var variant SpinnerVariant
    private var size float64?
    private var strokeWidth float64?
    private var tone Tone
    private var label string?
    private var accessibilityName string?
    private var className string?
    private var style Style?

    /// Creates a spinner with default size and variant.
    public init() { }

    /// Creates a spinner with a square size in logical pixels and an optional accessible label.
    public init(size float64, label string? = nil) {
        this.size = size
        this.label = label
    }

    /// Gets the reconciliation key for the mounted spinner cell.
    public prop Key string? {
        get -> key;
        init -> key = value
    }
    /// Gets the loading animation geometry variant.
    public prop Variant SpinnerVariant {
        get -> variant;
        init -> variant = value
    }
    /// Gets the finite positive square size in logical pixels. Nil uses 24.
    public prop Size float64? {
        get -> size;
        init -> size = value
    }
    /// Gets the finite positive ring thickness in logical pixels, at most half Size.
    public prop StrokeWidth float64? {
        get -> strokeWidth;
        init -> strokeWidth = value
    }
    /// Gets the semantic tone used for the indicator segments. Neutral uses the theme accent.
    public prop Tone Tone {
        get -> tone;
        init -> tone = value
    }
    /// Gets the accessible loading label fallback.
    public prop Label string? {
        get -> label;
        init -> label = value
    }
    /// Gets the explicit accessible name. Nil falls back to Label, then "Loading".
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

    /// Mounts a stateful spinner cell for these props.
    public func Build() Blob -> Cell.Mount[Spinner, SpinnerCell](this, Key)

    /// Builds a fresh Goo tree for a Blob slot.
    public func operator implicit(widget Spinner) Blob -> widget.Build()
}

internal class SpinnerCell : Cell[Spinner] {
    private let opacities[]Anim[float64] = [12]Anim[float64]
    private let scales[]Anim[float64] = [3]Anim[float64]
    private var variant SpinnerVariant?
    private var period float64

    shared {
        private let bar VectorPath = VectorPath.Line(0.5, 0.1, 0.5, 0.9)
    }

    public init() {
        for index in 0 ... 12 {
            opacities[index] = Animate(1.0)
        }
        for index in 0 ... 3 {
            scales[index] = Animate(1.0)
        }
    }

    protected override func Build() Blob {
        let tokens = WidgetStyles.Read()
        let size = Props.Size ?? 24.0
        let stroke = Props.StrokeWidth ?? Math.Max(2.0, size / 10.0)
        if !Double.IsFinite(size) || size <= 0.0 || !Double.IsFinite(stroke) || stroke <= 0.0 || stroke > size / 2.0 {
            throw ArgumentOutOfRangeException("Size")
        }

        let reduced = Host.Preferences.ReducedMotion == true
        let ring = Props.Variant == SpinnerVariant.Ring
        let bars = Props.Variant == SpinnerVariant.Bars
        let count = ring ? 12 : 3

        if reduced || !opacities[0].IsRunning || variant != Props.Variant || period != tokens.SpinnerPeriodMs {
            variant = Props.Variant
            period = tokens.SpinnerPeriodMs
            for anim in opacities {
                anim.Snap(1.0)
            }
            for anim in scales {
                anim.Snap(1.0)
            }
            let seconds = period / 1000.0
            for index in 0 ... count {
                let offset = float64(index) / float64(count)
                pulse(opacities[index], SpinnerPulse(seconds, offset, 0.25), reduced)
                if bars {
                    pulse(scales[index], SpinnerPulse(seconds, offset, 0.1875), reduced)
                }
            }
        }

        let color = Props.Tone == Tone.Neutral ? tokens.Accent : tokens.ToneColor(Props.Tone)
        let root = Container{
            Position: PositionType.Relative,
            Width: size,
            Height: size,
            Class: Props.Class,
            Style: Props.Style,
            Accessibility: Accessibility{
                Role: AccessibilityRole.Status,
                Name: Props.AccessibilityName ?? Props.Label ?? "Loading",
                Busy: true,
            },
        }

        let radius = (size - stroke) / 2.0
        let width = ring ? stroke : size / 5.0
        for index in 0 ... count {
            let angle = float64(index) / float64(count) * Math.PI * 2.0 - Math.PI / 2.0
            if bars {
                root.Add(
                    Shape{
                        Position: PositionType.Absolute,
                        Left: float64(index) * size * 0.4 - width / 2.0,
                        Top: 0.0,
                        Width: width * 2.0,
                        Height: size,
                        Path: bar,
                        Fit: ContentFit.Fill,
                        Stroke: Stroke.Solid(
                            Paint(color),
                            width,
                            StrokeCap.Round,
                            StrokeJoin.Miter,
                            4.0,
                            VectorEffect.NonScalingStroke
                        ),
                        Animated: AnimatedStyle{Opacity: opacities[index], ScaleY: scales[index]},
                    }
                )
            } else {
                root.Add(
                    Container{
                        Position: PositionType.Absolute,
                        Left: ring ? radius + Math.Cos(angle) * radius : float64(index) * size * 0.4,
                        Top: ring ? radius + Math.Sin(angle) * radius : (size - width) / 2.0,
                        Width: width,
                        Height: width,
                        BorderRadius: width / 2.0,
                        BackgroundColor: color,
                        Animated: AnimatedStyle{Opacity: opacities[index]},
                    }
                )
            }
        }

        return root
    }

    private func pulse(anim Anim[float64], sim SpinnerPulse, reduced bool) {
        if reduced {
            anim.Snap(sim.At(0.0))
        } else {
            anim.To(sim.At(0.0), (from float64, to float64, velocity float64) -> sim)
        }
    }
}

internal class SpinnerPulse(Period float64, Offset float64, Low float64) : Simulation {
    public override prop IsInfinite bool {
        get -> true
    }

    public override func Position(elapsed TimeSpan) float64 -> At(elapsed.TotalSeconds / Period)

    public override func Velocity(elapsed TimeSpan) float64 ->
    (1.0 - Low) * Math.PI / Period * Math.Cos((elapsed.TotalSeconds / Period - Offset) * Math.PI * 2.0)

    public override func Done(elapsed TimeSpan) bool -> false

    internal func At(phase float64) float64 -> Low +
        (1.0 - Low) * (Math.Sin((phase - Offset) * Math.PI * 2.0) + 1.0) / 2.0
}

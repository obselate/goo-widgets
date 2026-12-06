package Goo.Widgets.Inputs

import Goo

/// A multi-step progress and process stepper with customizable step pills, labels, and root container.
public data struct Stepper {
    /// Ordered list of step labels. Nil or empty renders an empty group container.
    var Labels[]?string
    /// Current zero-based active step index. Clamped to valid label range if nonempty.
    var CurrentIndex int32
    /// Accessible name for the stepper container.
    var AccessibilityName string?
    /// Custom accessible value text. Nil defaults to the current step label.
    var AccessibilityValueText string?
    /// Total width of the stepper container. Nil resolves to 100%.
    var Width Length?
    /// Height of each step pill container. Nil resolves to the theme control height.
    var Height Length?
    /// Spacing between step pills. Nil resolves to the theme control gap; explicit zero is preserved.
    var Gap float64?
    /// Horizontal padding inside each step pill. Nil resolves to the theme control padding; explicit zero is preserved.
    var PaddingHorizontal float64?
    /// Corner border radius of each step pill. Nil resolves to the theme control radius; explicit zero is preserved.
    var BorderRadius float64?
    /// Background color for completed steps. Nil resolves to the theme accent color.
    var CompletedColor Color?
    /// Background color for the current active step. Nil resolves to the theme accent color.
    var CurrentColor Color?
    /// Background color for upcoming incomplete steps. Nil resolves to the theme panel color.
    var UpcomingColor Color?
    /// Text color for completed and current steps. Nil resolves to the theme accent foreground color.
    var ActiveTextColor Color?
    /// Text color for upcoming incomplete steps. Nil resolves to the theme muted text color.
    var UpcomingTextColor Color?
    /// Font size for step label text. Nil resolves to the theme caption font size.
    var FontSize float64?
    /// Font weight for step label text. Nil resolves to the theme caption font weight.
    var FontWeight int32?
    /// Background transition duration in milliseconds. Nil resolves to the theme transition duration; explicit zero is preserved.
    var TransitionMs float64?
    /// Background transition easing. Nil resolves to Easing.EaseOut.
    var TransitionEasing Easing?
    /// Root container opacity. Nil resolves to 1.0; explicit zero is preserved.
    var Opacity float64?
    /// Optional visual transform applied to the root container. Nil resolves to identity.
    var Transform PanelTransform?
    /// Custom factory for step label text. Receives resolved props, step index, and label string.
    /// Return a fresh element or the supplied default.
    var CreateLabel Func[Stepper, int32, string, Text]?
    /// Custom factory for step pill container. Receives resolved props, step index, and label text.
    /// Return a fresh element or the supplied default.
    var CreateStep Func[Stepper, int32, Text, Container]?
    /// Custom factory for root container. Receives resolved props and array of step pill containers.
    /// Return a fresh element or the supplied default.
    var CreateRoot Func[Stepper, []Container, Container]?

    /// Builds a fresh Goo element tree after resolving props and factories.
    public func Build() Blob {
        let theme = WidgetTheme.Read()
        let createLabel = CreateLabel
        let createStep = CreateStep
        let createRoot = CreateRoot
        let rawLabels = Labels ?? []string{}
        let defaultHeight Length = theme.ControlHeight
        let count = rawLabels.Length
        var current = CurrentIndex
        if count > 0 {
            if current < 0 {
                current = 0
            } else if current >= count {
                current = count - 1
            }
        }

        let resolved = this with{
            Labels = rawLabels,
            CurrentIndex = current,
            Width = Width ?? Percent(100.0),
            Height = Height ?? defaultHeight,
            Gap = Gap ?? theme.ControlGap,
            PaddingHorizontal = PaddingHorizontal ?? theme.ControlPadding,
            BorderRadius = BorderRadius ?? theme.ControlRadius!!,
            CompletedColor = CompletedColor ?? theme.AccentColor,
            CurrentColor = CurrentColor ?? theme.AccentColor,
            UpcomingColor = UpcomingColor ?? theme.PanelColor,
            ActiveTextColor = ActiveTextColor ?? theme.OnAccentColor,
            UpcomingTextColor = UpcomingTextColor ?? theme.MutedTextColor,
            FontSize = FontSize ?? theme.CaptionFontSize,
            FontWeight = FontWeight ?? theme.CaptionFontWeight,
            TransitionMs = TransitionMs ?? theme.TransitionMs,
            TransitionEasing = TransitionEasing ?? Easing.EaseOut,
            Opacity = Opacity ?? 1.0,
            Transform = Transform ?? PanelTransform{},
            CreateLabel = nil,
            CreateStep = nil,
            CreateRoot = nil,
        }

        let pills = [count]Container
        for index in 0 ... count {
            let labelText = rawLabels[index]
            var text Text? = nil
            if let createLabel = createLabel {
                text = createLabel(resolved, index, labelText)
            } else {
                let textColor = if index <= current {
                    resolved.ActiveTextColor!!
                } else {
                    resolved.UpcomingTextColor!!
                }
                text = Text{
                    Content: labelText,
                    Color: textColor,
                    FontFamily: theme.FontFamily,
                    FontSize: resolved.FontSize!!,
                    FontWeight: resolved.FontWeight!!,
                    Accessibility: Accessibility{Hidden: true},
                }
            }

            var pill Container? = nil
            if let createStep = createStep {
                pill = createStep(resolved, index, text!!)
            } else {
                var fillColor = resolved.UpcomingColor!!
                if index < current {
                    fillColor = resolved.CompletedColor!!
                } else if index == current {
                    fillColor = resolved.CurrentColor!!
                }
                pill = Container{
                    Width: Percent(100.0),
                    Height: resolved.Height!!,
                    Padding: Edges{Right: resolved.PaddingHorizontal!!, Left: resolved.PaddingHorizontal!!},
                    BorderRadius: resolved.BorderRadius!!,
                    BackgroundColor: fillColor,
                    TransitionMs: resolved.TransitionMs!!,
                    TransitionEasing: resolved.TransitionEasing!!,
                    FlexGrow: 1.0,
                    AlignItems: AlignItems.Center,
                    JustifyContent: JustifyContent.Center,
                    text!!,
                }
            }
            pills[index] = pill!!
        }

        if let createRoot = createRoot {
            return createRoot(resolved, pills)
        }

        var semantics Accessibility? = nil
        if count > 0 {
            let accessibilityRange = AccessibilityValue{
                Minimum: 0.0,
                Maximum: float64(count - 1),
                Now: float64(current),
                Text: resolved.AccessibilityValueText ?? rawLabels[current],
            }
            if resolved.AccessibilityName != nil {
                semantics = Accessibility{
                    Role: AccessibilityRole.ProgressBar,
                    Name: resolved.AccessibilityName!!,
                    Range: accessibilityRange
                }
            } else {
                semantics = Accessibility{Role: AccessibilityRole.ProgressBar, Range: accessibilityRange}
            }
        } else if resolved.AccessibilityName != nil {
            semantics = Accessibility{Role: AccessibilityRole.Group, Name: resolved.AccessibilityName!!}
        } else {
            semantics = Accessibility{Role: AccessibilityRole.Group}
        }

        let root = Container{
            LineHeight: theme.LineHeight,
            Width: resolved.Width!!,
            Gap: resolved.Gap!!,
            Opacity: resolved.Opacity!!,
            Transform: resolved.Transform!!,
            FlexDirection: FlexDirection.Row,
            Accessibility: semantics,
        }
        for i in 0 ... count {
            root.Children.Add(Container{Key: "${i}", FlexGrow: 1.0, pills[i]})
        }
        return root
    }
}

/// Builds a fresh Goo tree for a Blob slot.
public func operator implicit (w Stepper) Blob -> w.Build()
